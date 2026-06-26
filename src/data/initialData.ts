/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Semester, Course, Session, CourseTask, SessionNote } from "../types";

export const initialSemesters: Semester[] = [
  { id: "sem_1", name: "Fall 2026", isActive: true },
  { id: "sem_2", name: "Spring 2027", isActive: false }
];

export const initialCourses: Course[] = [
  { id: "c_1", code: "CS302", name: "Artificial Intelligence", color: "#8b5cf6", professor: "Dr. Grace Hopper", semesterId: "sem_1" },
  { id: "c_2", code: "CS320", name: "Software Engineering", color: "#3b82f6", professor: "Dr. Alan Turing", semesterId: "sem_1" },
  { id: "c_3", code: "MATH210", name: "Linear Algebra", color: "#10b981", professor: "Prof. Ada Lovelace", semesterId: "sem_1" },
  { id: "c_4", code: "LIT102", name: "Technical Communication", color: "#ec4899", professor: "Dr. Maya Angelou", semesterId: "sem_1" },
  { id: "c_5", code: "CS399", name: "Capstone Project Lab", color: "#f59e0b", professor: "Prof. Katherine Johnson", semesterId: "sem_1" }
];

export const initialSessions: Session[] = [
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
];

export const initialTasks: CourseTask[] = [
  {
    id: "t_1",
    courseId: "c_1",
    title: "Neural Network Hyperparameter Tuning Lab",
    description: "Write a training loop and plot accuracy curves for learning rates: 0.1, 0.01, and 0.001.",
    dueDate: "2026-06-29",
    status: "pending",
    priority: "high"
  },
  {
    id: "t_2",
    courseId: "c_2",
    title: "UML Class Diagrams Draft",
    description: "Create a design diagram for ClassNav scheduling algorithms, indicating relationships.",
    dueDate: "2026-07-02",
    status: "pending",
    priority: "medium"
  },
  {
    id: "t_3",
    courseId: "c_3",
    title: "Linear Algebra Problem Set 4",
    description: "Problems 1-12 regarding Eigenvalues, Eigenvectors, and Diagonalization of symmetric matrices.",
    dueDate: "2026-06-27",
    status: "completed",
    priority: "high"
  },
  {
    id: "t_4",
    courseId: "c_4",
    title: "Oral Presentation Slide Deck",
    description: "5-slide deck summarizing our capstone agile methodology.",
    dueDate: "2026-07-05",
    status: "pending",
    priority: "low"
  }
];

export const initialNotes: SessionNote[] = [
  {
    id: "n_1",
    courseId: "c_1",
    date: "2026-06-22",
    content: "Learned about Feedforward Networks and backpropagation. Activation functions discussed: ReLU, Sigmoid, and Tanh. Focus on gradient explosion and vanishing gradients.",
    photos: ["https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=600&auto=format&fit=crop"],
    createdAt: "2026-06-22T10:15:00.000Z"
  },
  {
    id: "n_2",
    courseId: "c_2",
    date: "2026-06-23",
    content: "Sprint planning meeting. Dr. Turing advised using Scrum cards and estimating story points using Fibonacci sequences. Setup GitHub Actions for CI/CD.",
    photos: ["https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop"],
    createdAt: "2026-06-23T11:45:00.000Z"
  }
];

// Stylized visual timetable diagram SVG (mock timetable photo)
// We provide a beautiful mock image preview in the UI for the scanner to scan
export const mockTimetableSvg = `
<svg width="600" height="400" viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg" style="background:#1e1e2e; font-family:'Inter', sans-serif;">
  <rect x="0" y="0" width="600" height="400" rx="12" fill="#1e1e2e" stroke="#313244" stroke-width="4"/>
  
  <!-- Header -->
  <rect x="20" y="20" width="560" height="50" rx="8" fill="#252538"/>
  <text x="40" y="52" fill="#cdd6f4" font-size="18" font-weight="bold">UNIVERSITY OF COMPUTING — OFFICIAL TIMETABLE</text>
  <text x="500" y="50" fill="#f5c2e7" font-size="12" font-weight="600">SEMESTER 1</text>
  
  <!-- Grid Headers -->
  <text x="30" y="105" fill="#a6adc8" font-size="11" font-weight="bold">TIME</text>
  <text x="130" y="105" fill="#a6adc8" font-size="11" font-weight="bold">MON</text>
  <text x="220" y="105" fill="#a6adc8" font-size="11" font-weight="bold">TUE</text>
  <text x="310" y="105" fill="#a6adc8" font-size="11" font-weight="bold">WED</text>
  <text x="400" y="105" fill="#a6adc8" font-size="11" font-weight="bold">THU</text>
  <text x="490" y="105" fill="#a6adc8" font-size="11" font-weight="bold">FRI</text>
  
  <line x1="20" y1="115" x2="580" y2="115" stroke="#313244" stroke-width="2"/>
  
  <!-- Row 1: 09:00 - 10:30 -->
  <text x="30" y="150" fill="#bac2de" font-size="11" font-weight="600">09:00 - 10:30</text>
  <!-- Mon: CS302 (Artificial Intelligence) in Tech Hall 402 -->
  <rect x="120" y="125" width="80" height="45" rx="6" fill="#8b5cf6" fill-opacity="0.2" stroke="#8b5cf6" stroke-width="1.5"/>
  <text x="126" y="142" fill="#c4b5fd" font-size="10" font-weight="bold">CS302</text>
  <text x="126" y="153" fill="#a78bfa" font-size="8">Room 402</text>
  <text x="126" y="163" fill="#a6adc8" font-size="7">Dr. Hopper</text>

  <!-- Wed: CS302 (Artificial Intelligence) in Tech Hall 402 -->
  <rect x="300" y="125" width="80" height="45" rx="6" fill="#8b5cf6" fill-opacity="0.2" stroke="#8b5cf6" stroke-width="1.5"/>
  <text x="306" y="142" fill="#c4b5fd" font-size="10" font-weight="bold">CS302</text>
  <text x="306" y="153" fill="#a78bfa" font-size="8">Room 402</text>

  <!-- Row 2: 10:00 - 11:30 (Tues & Thurs) -->
  <text x="30" y="210" fill="#bac2de" font-size="11" font-weight="600">10:00 - 11:30</text>
  <!-- Tue: CS320 (Software Engineering) in Comp Lab B -->
  <rect x="210" y="185" width="80" height="45" rx="6" fill="#3b82f6" fill-opacity="0.2" stroke="#3b82f6" stroke-width="1.5"/>
  <text x="216" y="202" fill="#93c5fd" font-size="10" font-weight="bold">CS320</text>
  <text x="216" y="213" fill="#60a5fa" font-size="8">Comp Lab B</text>
  <text x="216" y="223" fill="#a6adc8" font-size="7">Dr. Turing</text>

  <!-- Thu: CS320 (Software Engineering) in Comp Lab B -->
  <rect x="390" y="185" width="80" height="45" rx="6" fill="#3b82f6" fill-opacity="0.2" stroke="#3b82f6" stroke-width="1.5"/>
  <text x="396" y="202" fill="#93c5fd" font-size="10" font-weight="bold">CS320</text>
  <text x="396" y="213" fill="#60a5fa" font-size="8">Comp Lab B</text>

  <!-- Row 3: 11:00 - 12:30 -->
  <text x="30" y="270" fill="#bac2de" font-size="11" font-weight="600">11:00 - 12:30</text>
  <!-- Mon: MATH210 (Linear Algebra) in Main Sci 105 -->
  <rect x="120" y="245" width="80" height="45" rx="6" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1.5"/>
  <text x="126" y="262" fill="#a7f3d0" font-size="10" font-weight="bold">MATH210</text>
  <text x="126" y="273" fill="#34d399" font-size="8">Sci 105</text>
  <text x="126" y="283" fill="#a6adc8" font-size="7">Prof. Lovelace</text>

  <!-- Wed: MATH210 (Linear Algebra) in Main Sci 105 -->
  <rect x="300" y="245" width="80" height="45" rx="6" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1.5"/>
  <text x="306" y="262" fill="#a7f3d0" font-size="10" font-weight="bold">MATH210</text>
  <text x="306" y="273" fill="#34d399" font-size="8">Sci 105</text>

  <!-- Row 4: 13:00 - 16:00 / 14:00 - 15:30 -->
  <text x="30" y="330" fill="#bac2de" font-size="11" font-weight="600">Afternoon</text>
  <!-- Mon 14:00: LIT102 (Tech Comm) -->
  <rect x="120" y="305" width="80" height="45" rx="6" fill="#ec4899" fill-opacity="0.2" stroke="#ec4899" stroke-width="1.5"/>
  <text x="126" y="322" fill="#fbcfe8" font-size="10" font-weight="bold">LIT102</text>
  <text x="126" y="333" fill="#f472b6" font-size="8">Hum 12</text>
  
  <!-- Tue 13:00-16:00: CS399 (Capstone Lab) -->
  <rect x="210" y="305" width="80" height="45" rx="6" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b" stroke-width="1.5"/>
  <text x="216" y="322" fill="#fef3c7" font-size="10" font-weight="bold">CS399</text>
  <text x="216" y="333" fill="#fbbf24" font-size="8">Innov Ctr</text>
  <text x="216" y="343" fill="#a6adc8" font-size="7">Prof. Johnson</text>

  <!-- Fri 10:00-13:00: CS399 (Capstone Lab) -->
  <rect x="490" y="185" width="80" height="105" rx="6" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b" stroke-width="1.5"/>
  <text x="496" y="202" fill="#fef3c7" font-size="10" font-weight="bold">CS399</text>
  <text x="496" y="213" fill="#fbbf24" font-size="8">Innov Ctr</text>
  <text x="496" y="225" fill="#a6adc8" font-size="7">10:00 - 13:00</text>

  <!-- Legend -->
  <rect x="20" y="365" width="560" height="20" rx="4" fill="#181825"/>
  <circle cx="35" cy="375" r="4" fill="#8b5cf6"/>
  <text x="45" y="378" fill="#cdd6f4" font-size="8">AI</text>
  <circle cx="95" cy="375" r="4" fill="#3b82f6"/>
  <text x="105" y="378" fill="#cdd6f4" font-size="8">Software Eng</text>
  <circle cx="175" cy="375" r="4" fill="#10b981"/>
  <text x="185" y="378" fill="#cdd6f4" font-size="8">Linear Alg</text>
  <circle cx="255" cy="375" r="4" fill="#ec4899"/>
  <text x="265" y="378" fill="#cdd6f4" font-size="8">Tech Comm</text>
  <circle cx="335" cy="375" r="4" fill="#f59e0b"/>
  <text x="345" y="378" fill="#cdd6f4" font-size="8">Capstone Lab</text>
  <text x="470" y="378" fill="#a6adc8" font-size="8">ClassNav Timetable Print Model</text>
</svg>
`;
