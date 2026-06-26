/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase body limit to handle image uploads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Initialize Gemini SDK with User-Agent telemetry as mandated
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API endpoint to analyze timetable scans
app.post("/api/scan-timetable", async (req, res) => {
  const { imageBase64, mimeType = "image/png" } = req.body;

  if (!imageBase64) {
    return res.status(400).json({ error: "No image content provided." });
  }

  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

  const prompt = `
    Please analyze this university timetable image. Extract the semesters, courses, and schedules.
    
    Requirements:
    1. Detect the semesters (if visible, assign a default semester like 'Fall Semester' or 'Spring Semester'). Set 'isActive' to true for the most recent one.
    2. Extract all courses:
       - 'code': Course code (e.g. 'CS101', 'MATH202'). If missing, invent a suitable code based on the course name.
       - 'name': Full course title (e.g. 'Intro to Programming').
       - 'professor': Name of the instructor if visible.
       - 'color': Assign a unique modern pastel or vibrant dark-mode friendly hex color (e.g. '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f43f5e').
    3. Extract all scheduled sessions:
       - 'dayOfWeek': MUST be a number where: 1 = Monday, 2 = Tuesday, 3 = Wednesday, 4 = Thursday, 5 = Friday, 6 = Saturday, 0 = Sunday.
       - 'startTime': MUST be in 24-hour format HH:MM (e.g., '09:00', '13:30', '15:15').
       - 'endTime': MUST be in 24-hour format HH:MM (e.g., '10:30', '14:45', '16:45').
       - 'room': Room number or location (e.g., 'Hall B', 'Lab 305').
       
    Make sure to match the 'courseId' in the session with the 'id' of the course. Also match the 'semesterId' in the course with the 'id' of the semester.
    Be extremely thorough. If some text is blurry or a schedule has multiple rows, combine them carefully to build a perfect calendar.
  `;

  // 1. Try Gemini first if configured
  if (ai) {
    try {
      console.log("Attempting timetable scan with Gemini AI...");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              semesters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Unique identifier for the semester" },
                    name: { type: Type.STRING, description: "Name of the semester (e.g., Fall 2026)" },
                    isActive: { type: Type.BOOLEAN, description: "Whether this is the current active semester" },
                  },
                  required: ["id", "name", "isActive"],
                },
              },
              courses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Unique identifier for the course" },
                    code: { type: Type.STRING, description: "Course code like CS-301" },
                    name: { type: Type.STRING, description: "Course full title" },
                    color: { type: Type.STRING, description: "Hex color representation" },
                    professor: { type: Type.STRING, description: "Professor name" },
                    semesterId: { type: Type.STRING, description: "ID of the semester this course belongs to" },
                  },
                  required: ["id", "code", "name", "color", "semesterId"],
                },
              },
              sessions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Unique identifier for the session" },
                    courseId: { type: Type.STRING, description: "ID of the associated course" },
                    dayOfWeek: { type: Type.INTEGER, description: "1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat, 0 = Sun" },
                    startTime: { type: Type.STRING, description: "24h start time string HH:MM" },
                    endTime: { type: Type.STRING, description: "24h end time string HH:MM" },
                    room: { type: Type.STRING, description: "Room number or name" },
                  },
                  required: ["id", "courseId", "dayOfWeek", "startTime", "endTime", "room"],
                },
              },
            },
            required: ["semesters", "courses", "sessions"],
          },
        },
      });

      const resultText = response.text;
      if (resultText) {
        const parsed = JSON.parse(resultText);
        const validated = validateAndSanitizeSchema(parsed);
        console.log("Successfully scanned timetable with Gemini AI.");
        return res.json({ ...validated, debugInfo: "Parsed successfully with Gemini AI 3.5" });
      }
    } catch (geminiError: any) {
      console.error("Gemini AI parse failed, checking fallback options. Error:", geminiError.message || geminiError);
    }
  } else {
    console.log("Gemini API key not configured. Checking fallback options...");
  }

  // 2. Try Groq Llama 3.2 Vision fallback if configured
  if (process.env.GROQ_API_KEY) {
    try {
      console.log("Attempting fallback scan with Groq Llama Vision...");
      const groqResult = await scanWithGroq(base64Data, mimeType, prompt);
      const validated = validateAndSanitizeSchema(groqResult);
      console.log("Successfully scanned timetable with Groq Llama Vision.");
      return res.json({ ...validated, debugInfo: "Parsed successfully with Groq Llama-3.2 Vision" });
    } catch (groqError: any) {
      console.error("Groq Llama Vision fallback also failed. Error:", groqError.message || groqError);
    }
  } else {
    console.warn("GROQ_API_KEY is not defined. Fallback option unavailable.");
  }

  // 3. Absolute Fallback to high quality mock demo if both fail or are unconfigured
  console.warn("No functional AI parser succeeded. Falling back to default high quality timetable template.");
  return res.json(getDemoParsedData("AI Services are currently unavailable. Used high-quality mock schedule generator."));
});

// Helper function to call Groq Llama Vision API
async function scanWithGroq(base64Data: string, mimeType: string, promptText: string): Promise<any> {
  const apiKey = process.env.GROQ_API_KEY;
  const base64Url = `data:${mimeType};base64,${base64Data}`;

  const fullPrompt = `${promptText}
  
  CRITICAL RESPONSE FORMAT:
  You MUST return a JSON object with EXACTLY the following structure:
  {
    "semesters": [
      { "id": "sem_1", "name": "Fall 2026", "isActive": true }
    ],
    "courses": [
      { "id": "c_1", "code": "CS-101", "name": "Intro to Computer Science", "color": "#3b82f6", "professor": "Dr. Smith", "semesterId": "sem_1" }
    ],
    "sessions": [
      { "id": "s_1", "courseId": "c_1", "dayOfWeek": 1, "startTime": "09:00", "endTime": "10:30", "room": "Room 204" }
    ]
  }
  
  Do not include any introductory or concluding text. Do not wrap the JSON in markdown codeblocks. Return ONLY the raw valid JSON object.`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "llama-3.2-11b-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: fullPrompt
            },
            {
              type: "image_url",
              image_url: {
                url: base64Url
              }
            }
          ]
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API responded with status ${response.status}: ${errorText}`);
  }

  const resJson = await response.json();
  const content = resJson.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("No content returned from Groq API response.");
  }

  return JSON.parse(content);
}

// Validator & Sanitizer to guarantee schema structure compliance
function validateAndSanitizeSchema(data: any): any {
  const result = {
    semesters: [] as any[],
    courses: [] as any[],
    sessions: [] as any[]
  };

  if (data && typeof data === "object") {
    if (Array.isArray(data.semesters)) {
      result.semesters = data.semesters.map((sem: any, i: number) => ({
        id: String(sem.id || `sem_${i + 1}`),
        name: String(sem.name || `Semester ${i + 1}`),
        isActive: sem.isActive === undefined ? i === 0 : Boolean(sem.isActive)
      }));
    }
    if (Array.isArray(data.courses)) {
      result.courses = data.courses.map((course: any, i: number) => ({
        id: String(course.id || `c_${i + 1}`),
        code: String(course.code || `COURSE-${i + 1}`).toUpperCase().trim(),
        name: String(course.name || `Course ${i + 1}`).trim(),
        color: String(course.color || "#3b82f6"),
        professor: course.professor ? String(course.professor).trim() : undefined,
        semesterId: String(course.semesterId || "sem_1")
      }));
    }
    if (Array.isArray(data.sessions)) {
      result.sessions = data.sessions.map((sess: any, i: number) => ({
        id: String(sess.id || `s_${i + 1}`),
        courseId: String(sess.courseId || ""),
        dayOfWeek: typeof sess.dayOfWeek === "number" ? sess.dayOfWeek : 1,
        startTime: String(sess.startTime || "09:00"),
        endTime: String(sess.endTime || "10:30"),
        room: String(sess.room || "Room 101").trim()
      }));
    }
  }

  // Ensure we have at least one active semester
  if (result.semesters.length === 0) {
    result.semesters.push({ id: "sem_1", name: "Fall Semester", isActive: true });
  }

  return result;
}

// Helper to provide nice mock schedule if Gemini is offline/unconfigured
function getDemoParsedData(message: string) {
  return {
    semesters: [
      { id: "sem_1", name: "Fall 2026 (Active)", isActive: true },
      { id: "sem_2", name: "Spring 2027", isActive: false }
    ],
    courses: [
      { id: "c_1", code: "CS302", name: "Artificial Intelligence", color: "#8b5cf6", professor: "Dr. Grace Hopper", semesterId: "sem_1" },
      { id: "c_2", code: "CS320", name: "Software Engineering", color: "#3b82f6", professor: "Dr. Alan Turing", semesterId: "sem_1" },
      { id: "c_3", code: "MATH210", name: "Linear Algebra", color: "#10b981", professor: "Prof. Ada Lovelace", semesterId: "sem_1" },
      { id: "c_4", code: "LIT102", name: "Technical Communication", color: "#ec4899", professor: "Dr. Maya Angelou", semesterId: "sem_1" },
      { id: "c_5", code: "CS399", name: "Capstone Project Lab", color: "#f59e0b", professor: "Prof. Katherine Johnson", semesterId: "sem_1" }
    ],
    sessions: [
      // Mondays
      { id: "s_1", courseId: "c_1", dayOfWeek: 1, startTime: "09:00", endTime: "10:30", room: "Tech Hall 402" },
      { id: "s_2", courseId: "c_3", dayOfWeek: 1, startTime: "11:00", endTime: "12:30", room: "Main Sci 105" },
      { id: "s_3", courseId: "c_4", dayOfWeek: 1, startTime: "14:00", endTime: "15:30", room: "Humanities 12" },
      
      // Tuesdays
      { id: "s_4", courseId: "c_2", dayOfWeek: 2, startTime: "10:00", endTime: "11:30", room: "Computing Lab B" },
      { id: "s_5", courseId: "c_5", dayOfWeek: 2, startTime: "13:00", endTime: "16:00", room: "Innovation Center" },

      // Wednesdays
      { id: "s_6", courseId: "c_1", dayOfWeek: 3, startTime: "09:00", endTime: "10:30", room: "Tech Hall 402" },
      { id: "s_7", courseId: "c_3", dayOfWeek: 3, startTime: "11:00", endTime: "12:30", room: "Main Sci 105" },

      // Thursdays
      { id: "s_8", courseId: "c_2", dayOfWeek: 4, startTime: "10:00", endTime: "11:30", room: "Computing Lab B" },
      { id: "s_9", courseId: "c_4", dayOfWeek: 4, startTime: "14:00", endTime: "15:30", room: "Humanities 12" },

      // Fridays
      { id: "s_10", courseId: "c_5", dayOfWeek: 5, startTime: "10:00", endTime: "13:00", room: "Innovation Center" }
    ],
    debugInfo: message
  };
}

// Start up Vite Dev Server or Serve Production files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ClassNav server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
