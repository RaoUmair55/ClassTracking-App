/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Semester {
  id: string;
  name: string;
  isActive: boolean;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  color: string;
  professor?: string;
  semesterId: string;
}

export interface Session {
  id: string;
  courseId: string;
  dayOfWeek: number; // 1 = Monday, 2 = Tuesday, 3 = Wednesday, 4 = Thursday, 5 = Friday, 6 = Saturday, 0 = Sunday
  startTime: string; // "HH:MM" e.g., "09:00"
  endTime: string;   // "HH:MM" e.g., "10:30"
  room: string;
}

export interface CourseTask {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  dueDate: string; // "YYYY-MM-DD"
  status: 'pending' | 'completed';
  priority: 'low' | 'medium' | 'high';
}

export interface SessionNote {
  id: string;
  courseId: string;
  sessionId?: string;
  date: string; // "YYYY-MM-DD"
  content: string;
  photos: string[]; // base64 image strings or local data urls
  createdAt: string;
}

// Format returned by the Gemini AI Timetable scanner
export interface ScannedTimetableResult {
  semesters: Semester[];
  courses: Course[];
  sessions: Session[];
  error?: string;
}
