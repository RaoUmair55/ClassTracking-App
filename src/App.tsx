/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Calendar, 
  BookOpen, 
  CheckSquare, 
  FileText, 
  Upload, 
  Search, 
  Plus, 
  Trash2, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  MapPin, 
  User, 
  Camera, 
  Bell, 
  RefreshCw, 
  HelpCircle, 
  Sparkles,
  ChevronRight,
  ChevronLeft,
  X,
  FileCode,
  Sliders,
  CalendarDays,
  GraduationCap,
  Check,
  Pencil
} from "lucide-react";
import { 
  Semester, 
  Course, 
  Session, 
  CourseTask, 
  SessionNote, 
  ScannedTimetableResult 
} from "./types";
import { 
  initialSemesters, 
  initialCourses, 
  initialSessions, 
  initialTasks, 
  initialNotes, 
  mockTimetableSvg 
} from "./data/initialData";

export default function App() {
  // --- Persistent Local States (Synced with localStorage for durable offline capabilities) ---
  const [semesters, setSemesters] = useState<Semester[]>(() => {
    const saved = localStorage.getItem("classnav_semesters");
    return saved ? JSON.parse(saved) : initialSemesters;
  });

  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem("classnav_courses");
    return saved ? JSON.parse(saved) : initialCourses;
  });

  const [sessions, setSessions] = useState<Session[]>(() => {
    const saved = localStorage.getItem("classnav_sessions");
    return saved ? JSON.parse(saved) : initialSessions;
  });

  const [tasks, setTasks] = useState<CourseTask[]>(() => {
    const saved = localStorage.getItem("classnav_tasks");
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [notes, setNotes] = useState<SessionNote[]>(() => {
    const saved = localStorage.getItem("classnav_notes");
    return saved ? JSON.parse(saved) : initialNotes;
  });

  // Save states to localStorage on any updates
  useEffect(() => {
    localStorage.setItem("classnav_semesters", JSON.stringify(semesters));
  }, [semesters]);

  useEffect(() => {
    localStorage.setItem("classnav_courses", JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem("classnav_sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem("classnav_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("classnav_notes", JSON.stringify(notes));
  }, [notes]);

  // --- Active Tabs/UI States ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'grid' | 'courses' | 'academics' | 'scanner'>('dashboard');
  const [coursesSubTab, setCoursesSubTab] = useState<'directory' | 'scanner'>('directory');
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState<{ id: string; message: string; type: 'info' | 'success' | 'warn' }[]>([]);

  // --- Time Simulation System ---
  // Default to a busy simulated time (Monday 10:15 AM) so the user sees live classes immediately
  const [simulatedDay, setSimulatedDay] = useState<number>(1); // 1 = Mon, 2 = Tue...
  const [simulatedTime, setSimulatedTime] = useState<string>("10:15"); // HH:MM
  const [isLiveClock, setIsLiveClock] = useState<boolean>(false);
  const [currentTimeDisplay, setCurrentTimeDisplay] = useState<string>("");

  // Handle live ticking clock updates or simulated time displays
  useEffect(() => {
    if (isLiveClock) {
      const updateClock = () => {
        const now = new Date();
        const hrs = String(now.getHours()).padStart(2, '0');
        const mins = String(now.getMinutes()).padStart(2, '0');
        setSimulatedTime(`${hrs}:${mins}`);
        setSimulatedDay(now.getDay()); // 0 = Sunday, 1 = Monday ...
      };
      updateClock();
      const interval = setInterval(updateClock, 10000); // update every 10s
      return () => clearInterval(interval);
    }
  }, [isLiveClock]);

  // Modals visibility state
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [isDemoPresetOpen, setIsDemoPresetOpen] = useState(false);

  // Form states
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseColor, setNewCourseColor] = useState("#3b82f6");
  const [newCourseProf, setNewCourseProf] = useState("");
  const [selectedSemesterId, setSelectedSemesterId] = useState("");
  const [newSessionDay, setNewSessionDay] = useState<number>(1);
  const [newSessionStart, setNewSessionStart] = useState("09:00");
  const [newSessionEnd, setNewSessionEnd] = useState("10:30");
  const [newSessionRoom, setNewSessionRoom] = useState("");

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCourseId, setNewTaskCourseId] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("2026-06-30");
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTaskDesc, setNewTaskDesc] = useState("");

  const [newNoteCourseId, setNewNoteCourseId] = useState("");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [newNotePhotoUrl, setNewNotePhotoUrl] = useState("");
  const [newNotePhotoFile, setNewNotePhotoFile] = useState<string | null>(null);

  // Scanner States
  const [scannerFile, setScannerFile] = useState<File | null>(null);
  const [scannerImagePreview, setScannerImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scannedResults, setScannedResults] = useState<ScannedTimetableResult | null>(null);

  // Course edit modal states
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editCourseCode, setEditCourseCode] = useState("");
  const [editCourseName, setEditCourseName] = useState("");
  const [editCourseProf, setEditCourseProf] = useState("");
  const [editCourseColor, setEditCourseColor] = useState("");
  
  // States for adding/editing a slot inline in edit modal
  const [editNewSessionDay, setEditNewSessionDay] = useState<number>(1);
  const [editNewSessionStart, setEditNewSessionStart] = useState("09:00");
  const [editNewSessionEnd, setEditNewSessionEnd] = useState("10:30");
  const [editNewSessionRoom, setEditNewSessionRoom] = useState("");

  // Auto-initialize first semester
  const activeSemester = semesters.find(s => s.isActive) || semesters[0];

  // Trigger simulated push notification
  const triggerNotification = (message: string, type: 'info' | 'success' | 'warn' = 'info') => {
    const id = Math.random().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  // Pre-fill fields for course creation
  useEffect(() => {
    if (activeSemester) {
      setSelectedSemesterId(activeSemester.id);
    }
    if (courses.length > 0) {
      setNewTaskCourseId(courses[0].id);
      setNewNoteCourseId(courses[0].id);
    }
  }, [activeSemester, courses]);

  // --- Core Utility Calculations for Dynamic Scheduling ---

  // Convert "HH:MM" to minutes from midnight
  const timeToMinutes = (timeStr: string): number => {
    const [h, m] = timeStr.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  // Convert minutes back to "HH:MM"
  const minutesToTime = (totalMins: number): string => {
    const h = Math.floor(totalMins / 60) % 24;
    const m = totalMins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  // Get current active session based on Simulated Day & Time
  const getCurrentSession = (): { session: Session; course: Course; minutesRemaining: number; minutesElapsed: number; percent: number } | null => {
    const currentMins = timeToMinutes(simulatedTime);
    
    // Only search sessions in courses belonging to the currently active semester
    const activeCourseIds = courses.filter(c => c.semesterId === activeSemester?.id).map(c => c.id);

    for (const session of sessions) {
      if (session.dayOfWeek === simulatedDay && activeCourseIds.includes(session.courseId)) {
        const startMins = timeToMinutes(session.startTime);
        const endMins = timeToMinutes(session.endTime);
        
        if (currentMins >= startMins && currentMins < endMins) {
          const duration = endMins - startMins;
          const elapsed = currentMins - startMins;
          const remaining = endMins - currentMins;
          const percent = Math.min(100, Math.max(0, (elapsed / duration) * 100));
          
          const course = courses.find(c => c.id === session.courseId);
          if (course) {
            return { session, course, minutesRemaining: remaining, minutesElapsed: elapsed, percent };
          }
        }
      }
    }
    return null;
  };

  // Get upcoming class session details
  const getUpNextSession = (): { session: Session; course: Course; minsUntilStart: number; relativeDayDesc: string } | null => {
    const currentMins = timeToMinutes(simulatedTime);
    const activeCourseIds = courses.filter(c => c.semesterId === activeSemester?.id).map(c => c.id);

    // Look for classes later today
    const todaysUpcoming = sessions
      .filter(s => s.dayOfWeek === simulatedDay && activeCourseIds.includes(s.courseId))
      .map(s => ({ session: s, startMins: timeToMinutes(s.startTime) }))
      .filter(item => item.startMins > currentMins)
      .sort((a, b) => a.startMins - b.startMins);

    if (todaysUpcoming.length > 0) {
      const nextItem = todaysUpcoming[0];
      const course = courses.find(c => c.id === nextItem.session.courseId);
      if (course) {
        return {
          session: nextItem.session,
          course,
          minsUntilStart: nextItem.startMins - currentMins,
          relativeDayDesc: "today"
        };
      }
    }

    // Look for classes on future days (looping through next 7 days)
    for (let i = 1; i <= 7; i++) {
      const targetDay = (simulatedDay + i) % 7;
      const targetDaySessions = sessions
        .filter(s => s.dayOfWeek === targetDay && activeCourseIds.includes(s.courseId))
        .map(s => ({ session: s, startMins: timeToMinutes(s.startTime) }))
        .sort((a, b) => a.startMins - b.startMins);

      if (targetDaySessions.length > 0) {
        const nextItem = targetDaySessions[0];
        const course = courses.find(c => c.id === nextItem.session.courseId);
        
        // Human description of relative day
        let relativeDayDesc = "";
        if (i === 1) relativeDayDesc = "tomorrow";
        else {
          const daysNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
          relativeDayDesc = `on ${daysNames[targetDay]}`;
        }

        if (course) {
          // Total minutes until start
          const minsUntilStart = (i * 24 * 60) + (nextItem.startMins - currentMins);
          return {
            session: nextItem.session,
            course,
            minsUntilStart,
            relativeDayDesc
          };
        }
      }
    }

    return null;
  };

  const currentActive = getCurrentSession();
  const upNext = getUpNextSession();

  // Helper to trigger class-starting alerts
  useEffect(() => {
    if (upNext && upNext.minsUntilStart === 10) {
      triggerNotification(`Reminder: ${upNext.course.name} is starting in 10 minutes in ${upNext.session.room}!`, 'warn');
    }
  }, [simulatedTime, simulatedDay]);

  // Format dynamic display string
  const getDayName = (dayNum: number): string => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[dayNum];
  };

  // Filter lists based on search bar query
  const filteredCourses = courses.filter(course => {
    if (course.semesterId !== activeSemester?.id) return false;
    const query = searchQuery.toLowerCase();
    return (
      course.name.toLowerCase().includes(query) ||
      course.code.toLowerCase().includes(query) ||
      (course.professor && course.professor.toLowerCase().includes(query))
    );
  });

  const filteredTasks = tasks.filter(task => {
    const course = courses.find(c => c.id === task.courseId);
    if (!course || course.semesterId !== activeSemester?.id) return false;
    const query = searchQuery.toLowerCase();
    return (
      task.title.toLowerCase().includes(query) ||
      (task.description && task.description.toLowerCase().includes(query)) ||
      course.name.toLowerCase().includes(query) ||
      course.code.toLowerCase().includes(query)
    );
  });

  const filteredNotes = notes.filter(note => {
    const course = courses.find(c => c.id === note.courseId);
    if (!course || course.semesterId !== activeSemester?.id) return false;
    const query = searchQuery.toLowerCase();
    return (
      note.content.toLowerCase().includes(query) ||
      course.name.toLowerCase().includes(query) ||
      course.code.toLowerCase().includes(query)
    );
  });

  // Handle manual course & schedule submission
  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseCode || !newCourseName) {
      triggerNotification("Please fill out course code and name.", "warn");
      return;
    }

    // Defensive boundaries / Hacker-proof limits
    if (courses.length >= 40) {
      triggerNotification("Limit of 40 courses per semester reached. Please remove a course to add another.", "warn");
      return;
    }
    if (newCourseCode.length > 20) {
      triggerNotification("Course code must be 20 characters or less.", "warn");
      return;
    }
    if (newCourseName.length > 100) {
      triggerNotification("Course title must be 100 characters or less.", "warn");
      return;
    }
    if (newCourseProf.length > 100) {
      triggerNotification("Professor name must be 100 characters or less.", "warn");
      return;
    }
    if (newSessionRoom && newSessionRoom.length > 50) {
      triggerNotification("Room location must be 50 characters or less.", "warn");
      return;
    }
    if (newSessionStart && newSessionEnd && newSessionStart >= newSessionEnd) {
      triggerNotification("Lecture slot end time must be after the start time.", "warn");
      return;
    }

    const targetSemesterId = selectedSemesterId || activeSemester?.id || "sem_1";
    const courseId = "c_" + Date.now();
    const newCourseObj: Course = {
      id: courseId,
      code: newCourseCode.toUpperCase().trim(),
      name: newCourseName.trim(),
      color: newCourseColor,
      professor: newCourseProf.trim() || undefined,
      semesterId: targetSemesterId
    };

    const newSessionsList: Session[] = [];
    if (newSessionRoom && newSessionStart && newSessionEnd) {
      newSessionsList.push({
        id: "s_" + Date.now() + "_1",
        courseId: courseId,
        dayOfWeek: Number(newSessionDay),
        startTime: newSessionStart,
        endTime: newSessionEnd,
        room: newSessionRoom.trim()
      });
    }

    setCourses(prev => [...prev, newCourseObj]);
    if (newSessionsList.length > 0) {
      setSessions(prev => [...prev, ...newSessionsList]);
    }

    triggerNotification(`Successfully added ${newCourseObj.code}: ${newCourseObj.name}!`, "success");
    
    // Reset forms
    setNewCourseCode("");
    setNewCourseName("");
    setNewCourseProf("");
    setNewSessionRoom("");
    setIsAddCourseOpen(false);
  };

  // Handle manual session attachment to existing course
  const [attachSessionCourseId, setAttachSessionCourseId] = useState("");
  const [isAttachSessionOpen, setIsAttachSessionOpen] = useState(false);

  const handleAttachSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attachSessionCourseId || !newSessionRoom || !newSessionStart || !newSessionEnd) {
      triggerNotification("Please fill out all schedule parameters.", "warn");
      return;
    }

    if (sessions.length >= 100) {
      triggerNotification("Lecture slot limit of 100 reached. Please remove unused slots first.", "warn");
      return;
    }
    if (newSessionRoom.length > 50) {
      triggerNotification("Room location must be 50 characters or less.", "warn");
      return;
    }
    if (newSessionStart >= newSessionEnd) {
      triggerNotification("Lecture slot end time must be after the start time.", "warn");
      return;
    }

    const newSess: Session = {
      id: "s_" + Date.now(),
      courseId: attachSessionCourseId,
      dayOfWeek: Number(newSessionDay),
      startTime: newSessionStart,
      endTime: newSessionEnd,
      room: newSessionRoom.trim()
    };

    setSessions(prev => [...prev, newSess]);
    triggerNotification("New class slot added successfully!", "success");
    setIsAttachSessionOpen(false);
    setNewSessionRoom("");
  };

  // Handle manual task submission
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !newTaskCourseId) {
      triggerNotification("Please specify an assignment title and course.", "warn");
      return;
    }

    if (tasks.length >= 150) {
      triggerNotification("Assignment limit of 150 reached. Please remove completed assignments first.", "warn");
      return;
    }
    if (newTaskTitle.length > 100) {
      triggerNotification("Assignment title must be 100 characters or less.", "warn");
      return;
    }
    if (newTaskDesc && newTaskDesc.length > 500) {
      triggerNotification("Assignment description must be 500 characters or less.", "warn");
      return;
    }

    const newTask: CourseTask = {
      id: "t_" + Date.now(),
      courseId: newTaskCourseId,
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || undefined,
      dueDate: newTaskDueDate,
      status: 'pending',
      priority: newTaskPriority
    };

    setTasks(prev => [...prev, newTask]);
    triggerNotification(`Added assignment: "${newTask.title}"!`, "success");

    // Reset
    setNewTaskTitle("");
    setNewTaskDesc("");
    setIsAddTaskOpen(false);
  };

  // Toggle Task completeness
  const toggleTaskStatus = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextStatus = t.status === 'pending' ? 'completed' : 'pending';
        triggerNotification(
          nextStatus === 'completed' ? "Assignment marked as completed!" : "Assignment marked as pending",
          "success"
        );
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  // Delete task
  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    triggerNotification("Assignment removed.", "info");
  };

  // Handle manual note & photo submission
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent || !newNoteCourseId) {
      triggerNotification("Note content cannot be empty.", "warn");
      return;
    }

    if (notes.length >= 150) {
      triggerNotification("Lecture notes limit of 150 reached. Please delete old notes first.", "warn");
      return;
    }
    if (newNoteContent.length > 5000) {
      triggerNotification("Note content must be 5000 characters or less.", "warn");
      return;
    }

    const photosArr: string[] = [];
    if (newNotePhotoUrl) {
      photosArr.push(newNotePhotoUrl);
    }
    if (newNotePhotoFile) {
      photosArr.push(newNotePhotoFile);
    }

    const newNoteObj: SessionNote = {
      id: "n_" + Date.now(),
      courseId: newNoteCourseId,
      date: new Date().toISOString().split("T")[0],
      content: newNoteContent.trim(),
      photos: photosArr,
      createdAt: new Date().toISOString()
    };

    setNotes(prev => [newNoteObj, ...prev]);
    triggerNotification("Saved new lecture note with attachment!", "success");

    // Reset
    setNewNoteContent("");
    setNewNotePhotoUrl("");
    setNewNotePhotoFile(null);
    setIsAddNoteOpen(false);
  };

  // Handle simulated photo snapping/file upload for Notes
  const handleNotePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        triggerNotification("Note attachment exceeds the 5MB limit. Please choose a smaller file.", "warn");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewNotePhotoFile(reader.result as string);
        triggerNotification("Photo attached successfully!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  // Delete note
  const handleDeleteNote = (noteId: string) => {
    setNotes(prev => prev.filter(n => n.id !== noteId));
    triggerNotification("Note deleted.", "info");
  };

  // Handle course edit initialization
  const startEditingCourse = (course: Course) => {
    setEditingCourse(course);
    setEditCourseCode(course.code);
    setEditCourseName(course.name);
    setEditCourseProf(course.professor || "");
    setEditCourseColor(course.color);
    
    setEditNewSessionRoom("");
  };

  // Update existing course details
  const handleUpdateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    if (!editCourseCode || !editCourseName) {
      triggerNotification("Please fill out course code and name.", "warn");
      return;
    }

    if (editCourseCode.length > 20) {
      triggerNotification("Course code must be 20 characters or less.", "warn");
      return;
    }
    if (editCourseName.length > 100) {
      triggerNotification("Course name must be 100 characters or less.", "warn");
      return;
    }
    if (editCourseProf.length > 100) {
      triggerNotification("Professor name must be 100 characters or less.", "warn");
      return;
    }

    setCourses(prev => prev.map(c => c.id === editingCourse.id ? {
      ...c,
      code: editCourseCode.toUpperCase().trim(),
      name: editCourseName.trim(),
      professor: editCourseProf.trim() || undefined,
      color: editCourseColor
    } : c));

    triggerNotification(`Updated ${editCourseCode.toUpperCase()} successfully!`, "success");
    setEditingCourse(null);
  };

  // Add a session inline during course editing
  const handleAddSessionInline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    if (!editNewSessionRoom || !editNewSessionStart || !editNewSessionEnd) {
      triggerNotification("Please fill out all lecture slot parameters.", "warn");
      return;
    }

    if (sessions.length >= 100) {
      triggerNotification("Lecture slot limit of 100 reached. Remove unused slots first.", "warn");
      return;
    }
    if (editNewSessionRoom.length > 50) {
      triggerNotification("Room location must be 50 characters or less.", "warn");
      return;
    }
    if (editNewSessionStart >= editNewSessionEnd) {
      triggerNotification("Slot end time must be after start time.", "warn");
      return;
    }

    const inlineSess: Session = {
      id: "s_" + Date.now(),
      courseId: editingCourse.id,
      dayOfWeek: Number(editNewSessionDay),
      startTime: editNewSessionStart,
      endTime: editNewSessionEnd,
      room: editNewSessionRoom.trim()
    };

    setSessions(prev => [...prev, inlineSess]);
    triggerNotification("Class lecture slot added!", "success");
    setEditNewSessionRoom("");
  };

  // Delete session inline during course editing
  const handleDeleteSessionInline = (sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    triggerNotification("Lecture slot removed.", "info");
  };

  // --- AI Timetable Image Scanner Logic ---

  const handleScannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        triggerNotification("Scanner file size exceeds the 5MB limit. Please choose a smaller image.", "warn");
        return;
      }
      setScannerFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScannerImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setScanError(null);
    }
  };

  const uploadAndScanImage = async (base64Image: string) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const response = await fetch("/api/scan-timetable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Image,
          mimeType: "image/png"
        })
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const data: ScannedTimetableResult & { debugInfo?: string } = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      setScannedResults(data);
      triggerNotification("Timetable analyzed successfully by Gemini AI!", "success");
    } catch (err: any) {
      console.error("Scanning failed:", err);
      setScanError(err.message || "Failed to scan image. Please try again.");
      triggerNotification("Scan failed. Try using our offline high-fidelity simulator.", "warn");
    } finally {
      setIsScanning(false);
    }
  };

  // Trigger scanning for custom uploaded timetable
  const handleStartScan = () => {
    if (!scannerImagePreview) {
      triggerNotification("Please upload or select a timetable image first.", "warn");
      return;
    }
    uploadAndScanImage(scannerImagePreview);
  };

  // Auto-scan using our built-in high-quality vector print model simulation
  const handleScanSamplePreset = () => {
    setIsScanning(true);
    setScanError(null);
    
    // Simulate a perfect Gemini parsing delay
    setTimeout(() => {
      const sampleResults: ScannedTimetableResult = {
        semesters: [
          { id: "sem_scan_1", name: "Fall 2026", isActive: true },
          { id: "sem_scan_2", name: "Spring 2027", isActive: false }
        ],
        courses: [
          { id: "c_s1", code: "CS302", name: "Artificial Intelligence", color: "#8b5cf6", professor: "Dr. Grace Hopper", semesterId: "sem_scan_1" },
          { id: "c_s2", code: "CS320", name: "Software Engineering", color: "#3b82f6", professor: "Dr. Alan Turing", semesterId: "sem_scan_1" },
          { id: "c_s3", code: "MATH210", name: "Linear Algebra", color: "#10b981", professor: "Prof. Ada Lovelace", semesterId: "sem_scan_1" },
          { id: "c_s4", code: "LIT102", name: "Technical Communication", color: "#ec4899", professor: "Dr. Maya Angelou", semesterId: "sem_scan_1" },
          { id: "c_s5", code: "CS399", name: "Capstone Project Lab", color: "#f59e0b", professor: "Prof. Katherine Johnson", semesterId: "sem_scan_1" }
        ],
        sessions: [
          { id: "s_s1", courseId: "c_s1", dayOfWeek: 1, startTime: "09:00", endTime: "10:30", room: "Tech Hall 402" },
          { id: "s_s2", courseId: "c_s3", dayOfWeek: 1, startTime: "11:00", endTime: "12:30", room: "Main Sci 105" },
          { id: "s_s3", courseId: "c_s4", dayOfWeek: 1, startTime: "14:00", endTime: "15:30", room: "Humanities 12" },
          { id: "s_s4", courseId: "c_s2", dayOfWeek: 2, startTime: "10:00", endTime: "11:30", room: "Computing Lab B" },
          { id: "s_s5", courseId: "c_s5", dayOfWeek: 2, startTime: "13:00", endTime: "16:00", room: "Innovation Center" },
          { id: "s_s6", courseId: "c_s1", dayOfWeek: 3, startTime: "09:00", endTime: "10:30", room: "Tech Hall 402" },
          { id: "s_s7", courseId: "c_s3", dayOfWeek: 3, startTime: "11:00", endTime: "12:30", room: "Main Sci 105" },
          { id: "s_s8", courseId: "c_s2", dayOfWeek: 4, startTime: "10:00", endTime: "11:30", room: "Computing Lab B" },
          { id: "s_s9", courseId: "c_s4", dayOfWeek: 4, startTime: "14:00", endTime: "15:30", room: "Humanities 12" },
          { id: "s_s10", courseId: "c_s5", dayOfWeek: 5, startTime: "10:00", endTime: "13:00", room: "Innovation Center" }
        ]
      };
      
      setScannedResults(sampleResults);
      setIsScanning(false);
      triggerNotification("Mock Print Timetable analyzed with 100% accuracy!", "success");
    }, 1800);
  };

  // Import scanned data into active store
  const handleImportScannedData = () => {
    if (!scannedResults) return;

    // Merge or overwrite semesters
    setSemesters(prev => {
      // Deactivate older ones if the scanned has active
      const hasActive = scannedResults.semesters.some(s => s.isActive);
      const cleanPrev = hasActive ? prev.map(s => ({ ...s, isActive: false })) : prev;
      return [...cleanPrev, ...scannedResults.semesters];
    });

    // Add scanned courses & sessions
    setCourses(prev => [...prev, ...scannedResults.courses]);
    setSessions(prev => [...prev, ...scannedResults.sessions]);

    triggerNotification("Scanned semester schedule imported successfully!", "success");
    setScannedResults(null);
    setScannerImagePreview(null);
    setScannerFile(null);
    setActiveTab("dashboard");
  };

  // Reset demo back to default values
  const handleResetAppToDefault = () => {
    if (confirm("Are you sure you want to reset all data back to default?")) {
      setSemesters(initialSemesters);
      setCourses(initialCourses);
      setSessions(initialSessions);
      setTasks(initialTasks);
      setNotes(initialNotes);
      triggerNotification("App data has been reset to system default.", "info");
    }
  };

  // Quick helper to shift simulated hour
  const adjustSimulatedTime = (amountMinutes: number) => {
    const currentMins = timeToMinutes(simulatedTime);
    let nextMins = currentMins + amountMinutes;
    if (nextMins < 0) nextMins += 24 * 60;
    if (nextMins >= 24 * 60) nextMins -= 24 * 60;
    setSimulatedTime(minutesToTime(nextMins));
  };

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col relative overflow-x-hidden selection:bg-indigo-500/30">
      
      {/* Background Neon Mesh Gradients (Frosted Glass Aesthetic) */}
      <div className="absolute top-[-10%] left-[-5%] w-[450px] h-[450px] bg-indigo-600/15 rounded-full blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[550px] h-[550px] bg-emerald-500/10 rounded-full blur-[160px] pointer-events-none"></div>
      <div className="absolute top-[40%] left-[30%] w-[350px] h-[350px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Persistent Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-md">
        {notifications.map(n => (
          <div 
            key={n.id} 
            className={`px-4 py-3 rounded-2xl border backdrop-blur-xl flex items-center gap-3 shadow-2xl transition-all duration-300 animate-slide-in ${
              n.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' 
                : n.type === 'warn' 
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' 
                : 'bg-white/10 border-white/10 text-indigo-200'
            }`}
          >
            {n.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />}
            {n.type === 'warn' && <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />}
            {n.type === 'info' && <Bell className="w-5 h-5 text-indigo-400 shrink-0" />}
            <span className="text-sm font-medium">{n.message}</span>
          </div>
        ))}
      </div>

      {/* Header Section */}
      <header className="h-20 px-4 md:px-8 flex items-center justify-between border-b border-white/10 bg-slate-950/80 backdrop-blur-xl z-30 fixed top-0 left-0 right-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Calendar className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">ClassNav</h1>
            <p className="text-[10px] text-white/40 tracking-wider uppercase font-bold hidden md:block">Real-Time University Pilot</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-md mx-4 md:mx-12">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search courses, rooms, tasks or notes..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-2.5 pl-11 pr-4 text-sm text-slate-100 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all backdrop-blur-md"
            />
            <Search className="absolute left-4 top-3 text-white/40 w-4 h-4" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-3 text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Semester selector & Controls */}
        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex flex-col items-end">
            <select 
              value={activeSemester?.id} 
              onChange={(e) => {
                const updated = semesters.map(s => ({ ...s, isActive: s.id === e.target.value }));
                setSemesters(updated);
                triggerNotification(`Switched to ${semesters.find(s => s.id === e.target.value)?.name}`, 'info');
              }}
              className="bg-transparent text-xs text-indigo-300 font-bold uppercase tracking-wider text-right border-0 focus:ring-0 cursor-pointer hover:text-indigo-200 outline-none"
            >
              {semesters.map(s => (
                <option key={s.id} value={s.id} className="bg-slate-900 text-slate-200 font-semibold">{s.name}</option>
              ))}
            </select>
            <span className="text-xs text-white/50 hidden md:inline">Active Term Schedule</span>
          </div>

          <div className="h-8 w-[1px] bg-white/10 hidden md:block"></div>

          {/* Controls & Reset App */}
          <div className="flex items-center gap-2">
            <button 
              onClick={handleResetAppToDefault}
              className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/40 hover:text-red-400 rounded-xl transition-all"
              title="Reset to Demo Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 border-2 border-indigo-500/30 flex items-center justify-center font-bold text-sm text-indigo-300" title="Student Profile">
              U
            </div>
          </div>
        </div>
      </header>

      {/* Main Core Container */}
      <div className="flex-1 flex flex-col p-4 md:p-6 pt-24 md:pt-[104px] gap-6 z-20 max-w-8xl mx-auto w-full pb-32">
        
        {/* Primary Screen Area */}
        <main className="flex-1 flex flex-col gap-6 min-w-0">

          {/* Simulation Time Control Bar */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-400" />
              <span className="text-sm font-semibold text-slate-200">Interactive Schedule Pilot Controls:</span>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              {/* Live vs Simulate Toggle */}
              <button 
                onClick={() => {
                  setIsLiveClock(!isLiveClock);
                  triggerNotification(isLiveClock ? "Simulated clock activated." : "Synchronizing with real local system clock...", "info");
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isLiveClock 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                }`}
              >
                {isLiveClock ? "● Live System Time" : "☉ Simulated Pilot Time"}
              </button>

              {/* Day Selector */}
              <select 
                disabled={isLiveClock}
                value={simulatedDay}
                onChange={(e) => setSimulatedDay(Number(e.target.value))}
                className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value={1}>Monday</option>
                <option value={2}>Tuesday</option>
                <option value={3}>Wednesday</option>
                <option value={4}>Thursday</option>
                <option value={5}>Friday</option>
                <option value={6}>Saturday</option>
                <option value={0}>Sunday</option>
              </select>

              {/* Hour adjustment arrows */}
              <div className="flex items-center bg-slate-900 border border-white/10 rounded-lg px-1.5 py-0.5">
                <button 
                  disabled={isLiveClock}
                  onClick={() => adjustSimulatedTime(-60)}
                  className="p-1 hover:text-indigo-400 disabled:opacity-30"
                  title="Subtract 1 hour"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono font-bold px-2 text-indigo-300">
                  {simulatedTime}
                </span>
                <button 
                  disabled={isLiveClock}
                  onClick={() => adjustSimulatedTime(60)}
                  className="p-1 hover:text-indigo-400 disabled:opacity-30"
                  title="Add 1 hour"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Minute adjustment buttons */}
              <div className="flex gap-1.5">
                <button 
                  disabled={isLiveClock}
                  onClick={() => adjustSimulatedTime(-15)}
                  className="px-2 py-1 bg-white/5 hover:bg-white/10 text-[10px] font-bold rounded text-white/60 hover:text-white disabled:opacity-30"
                >
                  -15m
                </button>
                <button 
                  disabled={isLiveClock}
                  onClick={() => adjustSimulatedTime(15)}
                  className="px-2 py-1 bg-white/5 hover:bg-white/10 text-[10px] font-bold rounded text-white/60 hover:text-white disabled:opacity-30"
                >
                  +15m
                </button>
              </div>
            </div>
          </div>

          {/* ACTIVE TAB CONTENTS */}

          {/* Tab 1: Dashboard */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* CURRENT CLASS HERO */}
              {currentActive ? (
                <div className="bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl rounded-[2rem] border border-white/15 p-6 md:p-8 flex flex-col relative overflow-hidden shadow-2xl">
                  {/* Neon pulsing ring */}
                  <div className="absolute top-0 right-0 p-6 md:p-8 flex flex-col items-end">
                    <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500 text-white rounded-full text-xs font-black uppercase tracking-wider mb-2 shadow-lg shadow-indigo-500/40">
                      <span className="w-2 h-2 bg-white rounded-full animate-ping"></span>
                      Live Now
                    </div>
                    <div className="text-3xl md:text-5xl font-mono font-black text-white/95 tracking-tight">
                      {simulatedTime}
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-center pr-32">
                    <span className="text-indigo-400 font-black tracking-widest text-xs uppercase mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
                      Current Active Class
                    </span>
                    <h2 className="text-2xl md:text-4xl font-black text-white leading-tight">
                      {currentActive.course.code} • {currentActive.course.name}
                    </h2>
                    
                    <div className="flex flex-wrap items-center gap-4 mt-4 text-white/70 text-sm font-semibold">
                      <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                        <MapPin className="w-4 h-4 text-emerald-400" />
                        <span>Room: {currentActive.session.room}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                        <Clock className="w-4 h-4 text-indigo-400" />
                        <span>Duration: {currentActive.session.startTime} — {currentActive.session.endTime}</span>
                      </div>
                      {currentActive.course.professor && (
                        <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                          <User className="w-4 h-4 text-amber-400" />
                          <span>{currentActive.course.professor}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Progress tracker */}
                  <div className="mt-8 pt-4 border-t border-white/5">
                    <div className="flex justify-between text-xs md:text-sm mb-2 font-bold tracking-wide">
                      <span className="text-indigo-300">{currentActive.minutesElapsed} mins elapsed</span>
                      <span className="text-slate-300">{currentActive.minutesRemaining} mins remaining</span>
                    </div>
                    <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500 relative" 
                        style={{ width: `${currentActive.percent}%` }}
                      >
                        <div className="absolute right-0 top-0 h-full w-4 bg-white/30 blur-sm animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10 p-8 flex flex-col items-center justify-center text-center py-12 relative overflow-hidden">
                  <div className="absolute top-4 right-4 text-slate-500 font-mono text-sm">{simulatedTime}</div>
                  <div className="w-16 h-16 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center mb-4">
                    <Calendar className="w-8 h-8 text-white/40" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-200">No Lecture Currently in Progress</h3>
                  <p className="text-slate-400 text-sm max-w-md mt-1">
                    You're free! Try shifting the Simulated Pilot Clock to a lecture hour (e.g. Mon 09:30 AM) to pilot the active progression timers.
                  </p>
                </div>
              )}

              {/* SECONDARY ROW: UP NEXT & QUICK ACTIONS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* UP NEXT COMPONENT */}
                <div className="bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10 p-6 flex flex-col shadow-xl">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping"></div>
                      <h3 className="font-bold text-lg text-slate-100">Coming Up Next</h3>
                    </div>
                    <span className="text-xs text-white/40 font-bold uppercase tracking-wider font-mono">Real-Time Queue</span>
                  </div>

                  {upNext ? (
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex gap-4">
                        <div 
                          className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-md shrink-0"
                          style={{ backgroundColor: upNext.course.color }}
                        >
                          {upNext.course.code.substring(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-slate-100 truncate">{upNext.course.name}</h4>
                          <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{upNext.session.room}</span>
                          </p>
                          <p className="text-xs text-indigo-300 font-bold mt-1 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{upNext.session.startTime} — {upNext.session.endTime}</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-wide">Starting soon:</span>
                        <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 font-bold text-xs">
                          In {Math.floor(upNext.minsUntilStart / 60) > 0 ? `${Math.floor(upNext.minsUntilStart / 60)}h ` : ""}{upNext.minsUntilStart % 60}m ({upNext.relativeDayDesc})
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                      <p className="text-white/40 text-sm">No scheduled classes found in the queue.</p>
                      <button 
                        onClick={() => { setActiveTab('courses'); setCoursesSubTab('scanner'); }} 
                        className="mt-3 text-xs text-indigo-400 font-bold hover:underline flex items-center gap-1"
                      >
                        <Upload className="w-3.5 h-3.5" /> Scan or upload timetable
                      </button>
                    </div>
                  )}
                </div>

                {/* QUICK ASSIGNMENT SUMMARY */}
                <div className="bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10 p-6 flex flex-col shadow-xl">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg text-slate-100">Tasks Due Soon</h3>
                    <button 
                      onClick={() => setActiveTab('academics')}
                      className="text-xs text-indigo-400 font-extrabold uppercase tracking-wider hover:underline"
                    >
                      View All
                    </button>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[180px] pr-1">
                    {filteredTasks.filter(t => t.status === 'pending').slice(0, 3).map(task => {
                      const course = courses.find(c => c.id === task.courseId);
                      return (
                        <div key={task.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                          <button 
                            onClick={() => toggleTaskStatus(task.id)}
                            className="w-5 h-5 rounded border border-indigo-500/50 flex items-center justify-center hover:bg-indigo-500/10 transition-colors shrink-0"
                          >
                            <div className="w-2.5 h-2.5 rounded-sm bg-transparent"></div>
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-100 truncate">{task.title}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span 
                                className="text-[10px] font-bold px-1.5 py-0.5 rounded" 
                                style={{ backgroundColor: (course?.color || '#3b82f6') + '20', color: course?.color || '#3b82f6' }}
                              >
                                {course?.code || 'Task'}
                              </span>
                              <span className="text-[10px] text-white/40">Due {task.dueDate}</span>
                            </div>
                          </div>
                          
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            task.priority === 'high' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                            task.priority === 'medium' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                            'bg-slate-500/20 text-slate-300 border border-slate-500/30'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      );
                    })}

                    {filteredTasks.filter(t => t.status === 'pending').length === 0 && (
                      <div className="h-full flex flex-col items-center justify-center text-center py-6 text-white/40 text-sm">
                        <CheckCircle className="w-8 h-8 text-emerald-500/30 mb-2" />
                        <p>No pending assignments. All clean!</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* Tab 3: Dedicated Course Directory Page */}
          {activeTab === 'courses' && (
            <div className="bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-6 md:p-8 flex flex-col shadow-xl animate-fade-in animate-duration-300">
              
              {/* Inner sub-tab selector for Courses vs AI Scanner */}
              <div className="flex bg-black/40 p-1 rounded-2xl w-fit mb-6 border border-white/5 self-start">
                <button
                  onClick={() => setCoursesSubTab('directory')}
                  className={`px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                    coursesSubTab === 'directory'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Course Catalogue
                </button>
                <button
                  onClick={() => setCoursesSubTab('scanner')}
                  className={`px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                    coursesSubTab === 'scanner'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-300 animate-pulse" />
                  Gemini AI Scanner
                </button>
              </div>

              {coursesSubTab === 'directory' ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-2xl font-black text-slate-100 flex items-center gap-2">
                        <BookOpen className="w-6 h-6 text-indigo-400" />
                        University Course Directory
                      </h3>
                      <p className="text-sm text-white/50">Manage your active semester modules, professors, and class schedules</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setIsAddCourseOpen(true)}
                        className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-indigo-500/25"
                      >
                        <Plus className="w-4 h-4" /> Add New Course
                      </button>
                      <button 
                        onClick={() => {
                          if (courses.length > 0) {
                            setAttachSessionCourseId(courses[0].id);
                            setIsAttachSessionOpen(true);
                          } else {
                            triggerNotification("Please create a course first before planning sessions.", "warn");
                          }
                        }}
                        className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-slate-200 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all"
                      >
                        <Calendar className="w-4 h-4 text-indigo-400" /> Add Lecture Slot
                      </button>
                    </div>
                  </div>

                  {/* Course items grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCourses.map(course => {
                      const courseSessions = sessions.filter(s => s.courseId === course.id);
                      const courseTasks = tasks.filter(t => t.courseId === course.id && t.status === 'pending');
                      const courseNotes = notes.filter(n => n.courseId === course.id);

                      return (
                        <div key={course.id} className="p-5 rounded-[1.75rem] bg-white/5 border border-white/5 hover:border-white/10 transition-all flex flex-col justify-between relative group shadow-lg">
                          
                          {/* Actions row */}
                          <div className="absolute top-4 right-4 flex items-center gap-1 opacity-100 md:opacity-20 md:group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => startEditingCourse(course)}
                              className="text-white/40 hover:text-indigo-400 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                              title="Edit Course"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => {
                                if (confirm(`Remove course "${course.name}" and its schedules?`)) {
                                  setCourses(prev => prev.filter(c => c.id !== course.id));
                                  setSessions(prev => prev.filter(s => s.courseId !== course.id));
                                  triggerNotification(`Removed course ${course.code}`, 'info');
                                }
                              }}
                              className="text-white/40 hover:text-red-400 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                              title="Delete Course"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <span 
                                className="text-xs font-black px-2.5 py-1 rounded-lg text-white"
                                style={{ backgroundColor: course.color }}
                              >
                                {course.code}
                              </span>
                              {course.professor && (
                                <span className="text-xs text-white/50 truncate font-medium">by {course.professor}</span>
                              )}
                            </div>
                            <h4 className="font-extrabold text-slate-100 text-base group-hover:text-indigo-300 transition-colors leading-tight">{course.name}</h4>
                            
                            {/* Course Sessions list */}
                            <div className="mt-4 space-y-2 bg-black/20 p-3 rounded-xl border border-white/5">
                              <p className="text-[10px] uppercase tracking-wider text-white/30 font-bold">Lecture Slots</p>
                              {courseSessions.length > 0 ? (
                                courseSessions.map(cs => (
                                  <div key={cs.id} className="text-xs text-slate-300 flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-indigo-400/70" />
                                    <span>{getDayName(cs.dayOfWeek)} {cs.startTime} - {cs.endTime} @ <strong className="text-white font-medium">{cs.room}</strong></span>
                                  </div>
                                ))
                              ) : (
                                <p className="text-xs text-white/30 italic">No slots scheduled. Use "Add Lecture Slot".</p>
                              )}
                            </div>
                          </div>

                          {/* Badges footer */}
                          <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between">
                            <span className="text-[10px] bg-indigo-500/10 text-indigo-300 px-2.5 py-1 rounded-full font-bold">
                              {courseTasks.length} Pending Tasks
                            </span>
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2.5 py-1 rounded-full font-bold">
                              {courseNotes.length} Notes Captured
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {filteredCourses.length === 0 && (
                      <div className="col-span-full py-16 flex flex-col items-center justify-center text-center text-slate-500">
                        <BookOpen className="w-14 h-14 mb-3 text-slate-600" />
                        <p className="font-bold text-slate-400">No courses matching your criteria</p>
                        <button 
                          onClick={() => {
                            setCourses(initialCourses);
                            setSessions(initialSessions);
                            triggerNotification("Restored prefilled schedule templates!", "success");
                          }} 
                          className="mt-2 text-xs text-indigo-400 font-extrabold hover:underline"
                        >
                          Restore default template courses
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="animate-fade-in relative overflow-hidden bg-black/20 p-6 md:p-8 rounded-[2rem] border border-white/5">
                  {/* Decorative AI aura */}
                  <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none"></div>

                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="px-2.5 py-1 bg-indigo-500 text-white font-black text-[10px] uppercase tracking-widest rounded-full flex items-center gap-1.5 shadow-lg shadow-indigo-500/30">
                        <Sparkles className="w-3 h-3" /> Gemini 3.5 AI Powered
                      </div>
                    </div>
                    <h3 className="text-xl md:text-2xl font-black text-slate-100">Schedule Timetable Scanner</h3>
                    <p className="text-xs md:text-sm text-white/50 max-w-2xl mt-1">
                      Snap or upload a printed picture of your university timetable layout. Our AI engine extracts semesters, custom pastel color assignments, professors, times, and maps them instantly.
                    </p>
                  </div>

                  {/* FILE DROPZONE & PRESETS */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                    
                    {/* UPLOADER / CAPTURER BLOCK */}
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-white/20 hover:border-indigo-500/50 bg-white/5 hover:bg-white/10 p-8 rounded-3xl text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[220px] relative">
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleScannerFileChange}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />

                        {scannerImagePreview ? (
                          <div className="w-full h-full max-h-[180px] relative rounded-xl overflow-hidden aspect-video">
                            <img 
                              src={scannerImagePreview} 
                              alt="Timetable preview" 
                              className="w-full h-full object-cover" 
                            />
                            <button 
                              onClick={(e) => {
                                e.preventDefault();
                                setScannerImagePreview(null);
                                setScannerFile(null);
                              }}
                              className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 rounded-lg text-white"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center">
                            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-2 text-indigo-400">
                              <Upload className="w-5 h-5 stroke-[2]" />
                            </div>
                            <h4 className="font-extrabold text-slate-200 text-sm">Drag & Drop or Click to Select</h4>
                            <p className="text-[11px] text-white/40 mt-1 max-w-xs">Supports printed JPEG, PNG, or mobile snaps.</p>
                          </div>
                        )}
                      </div>

                      {/* Actions Bar */}
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={handleStartScan}
                          disabled={isScanning || !scannerImagePreview}
                          className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white font-extrabold rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 text-xs"
                        >
                          {isScanning ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              Analyzing with Gemini AI...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              Extract with Gemini AI
                            </>
                          )}
                        </button>
                        
                        <button 
                          onClick={() => setIsDemoPresetOpen(true)}
                          className="px-3 py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 font-bold rounded-xl transition-all text-[11px] flex items-center gap-1 shrink-0"
                          title="View Sample Print Models"
                        >
                          <HelpCircle className="w-3.5 h-3.5 text-indigo-400" /> Use Sample
                        </button>
                      </div>

                      {scanError && (
                        <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-200 text-xs rounded-xl flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                          <span>{scanError}</span>
                        </div>
                      )}
                    </div>

                    {/* RESULTS PREVIEW PANEL */}
                    <div className="bg-white/5 border border-white/10 p-4 md:p-5 rounded-3xl flex flex-col min-h-[300px] justify-between">
                      <div>
                        <h4 className="font-bold text-slate-200 flex items-center gap-2 pb-2 border-b border-white/10 mb-3 uppercase tracking-widest text-[10px]">
                          <FileCode className="w-4 h-4 text-indigo-400" />
                          Extracted AI Structure Output
                        </h4>

                        {scannedResults ? (
                          <div className="space-y-3">
                            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-xl text-[11px] flex items-center gap-2">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>Extracted {scannedResults.courses.length} courses, {scannedResults.sessions.length} sessions.</span>
                            </div>

                            {/* Extracted Courses preview lists */}
                            <div className="max-h-[160px] overflow-y-auto space-y-2 pr-1">
                              {scannedResults.courses.map((course, idx) => {
                                const relatedSessions = scannedResults.sessions.filter(s => s.courseId === course.id);
                                return (
                                  <div key={idx} className="p-2 bg-white/5 border border-white/5 rounded-xl text-[11px] flex items-center justify-between">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span 
                                        className="w-2 h-2 rounded-full shrink-0" 
                                        style={{ backgroundColor: course.color }}
                                      ></span>
                                      <div className="min-w-0">
                                        <p className="font-extrabold text-slate-200 truncate">{course.code}: {course.name}</p>
                                        <p className="text-[9px] text-white/40 truncate">{course.professor || "No professor info"}</p>
                                      </div>
                                    </div>
                                    <span className="text-[9px] bg-indigo-500/10 text-indigo-300 font-bold px-1.5 py-0.5 rounded-full shrink-0 ml-2">
                                      {relatedSessions.length} slots
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-12 text-white/30 flex flex-col items-center justify-center">
                            <Sparkles className="w-10 h-10 text-indigo-500/30 mb-1.5 animate-pulse" />
                            <p className="text-xs font-semibold text-slate-400">Ready for scanning</p>
                            <p className="text-[11px] text-white/40 max-w-xs mt-1">
                              Snap your timetable photo or click "Use Sample" to simulate AI extraction instantly!
                            </p>
                          </div>
                        )}
                      </div>

                      {scannedResults && (
                        <div className="pt-3 border-t border-white/10 flex items-center gap-2 mt-4">
                          <button 
                            onClick={() => setScannedResults(null)}
                            className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-400 rounded-lg text-xs transition-colors"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={() => {
                              handleImportScannedData();
                              setCoursesSubTab('directory');
                            }}
                            className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-transform"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Import Timetable
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}

          {/* Tab 2: Weekly Grid Calendar Overview */}
          {activeTab === 'grid' && (
            <div className="bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-6 md:p-8 flex flex-col shadow-xl animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-100 flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-indigo-400" />
                    Weekly Calendar Grid
                  </h3>
                  <p className="text-sm text-white/50">Full overview of all scheduled class lectures in active semester</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsAddCourseOpen(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-1 transition-all"
                  >
                    <Plus className="w-4 h-4" /> Add Lecture Slot
                  </button>
                </div>
              </div>

              {/* TIMETABLE GRID COMPONENT */}
              <div className="w-full overflow-x-auto">
                <div className="min-w-[800px] grid grid-cols-8 gap-2 pb-4">
                  
                  {/* Time label column header */}
                  <div className="p-2 border-r border-white/10">
                    <span className="text-xs font-bold text-white/40 uppercase tracking-widest font-mono">Hours</span>
                  </div>

                  {/* Day Columns Headers */}
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((dayName, idx) => {
                    const dayVal = idx === 6 ? 0 : idx + 1; // 1 = Mon, 2 = Tue... 0 = Sun
                    const isToday = simulatedDay === dayVal;
                    return (
                      <div 
                        key={dayName} 
                        className={`p-3 rounded-xl text-center border transition-all ${
                          isToday 
                            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 font-black' 
                            : 'bg-white/5 text-slate-200 border-transparent'
                        }`}
                      >
                        <p className="text-xs uppercase tracking-wider">{dayName.substring(0, 3)}</p>
                        {isToday && <span className="text-[9px] bg-indigo-500 text-white px-2 py-0.5 rounded-full font-bold">TODAY</span>}
                      </div>
                    );
                  })}

                  {/* Hourly Rows (08:00 to 18:00) */}
                  {Array.from({ length: 11 }).map((_, hourIdx) => {
                    const hour = 8 + hourIdx;
                    const timeLabel = `${String(hour).padStart(2, '0')}:00`;

                    return (
                      <React.Fragment key={hour}>
                        {/* Time slot indicator */}
                        <div className="p-3 border-r border-white/10 flex items-center justify-end pr-4 text-xs font-semibold text-white/40 font-mono">
                          {timeLabel}
                        </div>

                        {/* 7 Days blocks */}
                        {Array.from({ length: 7 }).map((_, dayIdx) => {
                          const dayVal = dayIdx === 6 ? 0 : dayIdx + 1;
                          
                          // Find sessions happening during this hour slot
                          const activeCourseIds = courses.filter(c => c.semesterId === activeSemester?.id).map(c => c.id);
                          const slots = sessions.filter(s => {
                            if (s.dayOfWeek !== dayVal || !activeCourseIds.includes(s.courseId)) return false;
                            const startH = Number(s.startTime.split(":")[0]);
                            const endH = Number(s.endTime.split(":")[0]);
                            return hour >= startH && hour < endH;
                          });

                          return (
                            <div 
                              key={dayIdx} 
                              className="min-h-[70px] bg-white/5 border border-white/5 rounded-xl p-1 flex flex-col gap-1 relative group hover:bg-white/10 transition-colors"
                            >
                              {slots.map(session => {
                                const course = courses.find(c => c.id === session.courseId);
                                if (!course) return null;
                                return (
                                  <div 
                                    key={session.id}
                                    style={{ borderLeftColor: course.color }}
                                    className="p-1.5 rounded-lg text-[10px] text-left border-l-4 h-full flex flex-col justify-between shadow transition-all duration-300 bg-slate-900/80"
                                  >
                                    <div className="font-extrabold text-slate-100 truncate">
                                      {course.code}: {course.name}
                                    </div>
                                    <div className="text-[9px] text-slate-400 font-medium truncate mt-1 flex items-center gap-0.5">
                                      <MapPin className="w-3 h-3 stroke-[2.5]" />
                                      {session.room}
                                    </div>
                                    <div className="text-[8px] text-indigo-300 font-bold mt-1">
                                      {session.startTime}-{session.endTime}
                                    </div>

                                    {/* Inline delete session */}
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (confirm(`Remove this lecture schedule block?`)) {
                                          setSessions(prev => prev.filter(s => s.id !== session.id));
                                          triggerNotification("Schedule block removed.", "info");
                                        }
                                      }}
                                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 p-0.5 hover:bg-white/5 rounded transition-opacity"
                                      title="Remove slot"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}

                </div>
              </div>

              {/* Grid Legend */}
              <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap gap-4 text-xs font-bold uppercase tracking-wider">
                <span className="text-white/40">Active Directory Color Key:</span>
                <div className="flex flex-wrap gap-3">
                  {courses.filter(c => c.semesterId === activeSemester?.id).map(c => (
                    <div key={c.id} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }}></span>
                      <span className="text-slate-300">{c.code}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Unified Academics (Tasks & Notes combined on one page) */}
          {activeTab === 'academics' && (
            <div className="space-y-6 animate-fade-in animate-duration-300">
              
              {/* Header card with quick actions */}
              <div className="bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-6 md:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-100 flex items-center gap-2">
                    <GraduationCap className="w-7 h-7 text-indigo-400" />
                    Academics & Study Hub
                  </h3>
                  <p className="text-sm text-white/50">Manage assignments and review blackboard notes in one unified workspace</p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button 
                    onClick={() => setIsAddTaskOpen(true)}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-500/25 transition-all"
                  >
                    <Plus className="w-4 h-4" /> Add Assignment Task
                  </button>
                  <button 
                    onClick={() => setIsAddNoteOpen(true)}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/25 transition-all"
                  >
                    <Camera className="w-4 h-4" /> Snap & Write Note
                  </button>
                </div>
              </div>

              {/* Two-column layout: Left column = Tasks, Right column = Notes */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* COLUMN 1: Assignments (7 cols out of 12) */}
                <div className="lg:col-span-7 bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-6 shadow-xl flex flex-col">
                  <div className="flex items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <CheckSquare className="w-5.5 h-5.5 text-indigo-400" />
                      <h4 className="font-extrabold text-lg text-slate-100">Tasks & Deliverables</h4>
                    </div>
                    <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-black rounded-full">
                      {filteredTasks.filter(t => t.status === 'pending').length} Active
                    </span>
                  </div>

                  <div className="space-y-6">
                    {/* Pending Section */}
                    <div className="space-y-3">
                      {filteredTasks.filter(t => t.status === 'pending').map(task => {
                        const course = courses.find(c => c.id === task.courseId);
                        return (
                          <div key={task.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                            <div className="flex items-start gap-3">
                              <button 
                                onClick={() => toggleTaskStatus(task.id)}
                                className="w-6 h-6 rounded-lg border-2 border-indigo-500/50 flex items-center justify-center hover:bg-indigo-500/10 transition-all shrink-0 mt-0.5"
                              >
                                <div className="w-3 h-3 rounded-sm bg-transparent"></div>
                              </button>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span 
                                    className="text-[10px] font-black px-2 py-0.5 rounded text-white"
                                    style={{ backgroundColor: course?.color || '#3b82f6' }}
                                  >
                                    {course?.code || 'Core'}
                                  </span>
                                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                    task.priority === 'high' ? 'bg-red-500/10 text-red-300 border border-red-500/20' :
                                    task.priority === 'medium' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' :
                                    'bg-slate-500/10 text-slate-300 border border-slate-500/20'
                                  }`}>
                                    {task.priority} Priority
                                  </span>
                                  <span className="text-xs text-white/40 ml-auto font-mono">Due {task.dueDate}</span>
                                </div>

                                <h5 className="font-extrabold text-slate-100 text-sm mt-2">{task.title}</h5>
                                {task.description && (
                                  <p className="text-xs text-slate-400 mt-1 leading-relaxed bg-black/20 p-2 rounded-lg border border-white/5">
                                    {task.description}
                                  </p>
                                )}
                              </div>

                              <button 
                                onClick={() => handleDeleteTask(task.id)}
                                className="text-white/20 hover:text-red-400 p-1 rounded hover:bg-white/5 transition-all shrink-0 ml-2"
                                title="Delete Task"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {filteredTasks.filter(t => t.status === 'pending').length === 0 && (
                        <div className="py-12 text-center text-white/30 text-sm bg-white/5 rounded-2xl border border-dashed border-white/10">
                          <CheckCircle className="w-10 h-10 text-emerald-500/20 mx-auto mb-2" />
                          <p>No assignments pending. Outstanding job!</p>
                        </div>
                      )}
                    </div>

                    {/* Completed Section */}
                    {filteredTasks.filter(t => t.status === 'completed').length > 0 && (
                      <div className="space-y-3 pt-4 border-t border-white/5">
                        <div className="flex items-center justify-between text-white/40 text-xs font-bold uppercase tracking-wider mb-2">
                          <span>Completed ({filteredTasks.filter(t => t.status === 'completed').length})</span>
                        </div>
                        
                        <div className="space-y-2 opacity-60 max-h-[220px] overflow-y-auto pr-1">
                          {filteredTasks.filter(t => t.status === 'completed').map(task => {
                            const course = courses.find(c => c.id === task.courseId);
                            return (
                              <div key={task.id} className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all flex items-center justify-between relative group">
                                <div className="flex items-center gap-3 min-w-0">
                                  <button 
                                    onClick={() => toggleTaskStatus(task.id)}
                                    className="w-5 h-5 rounded-md bg-emerald-500 flex items-center justify-center hover:bg-emerald-600 transition-all shrink-0"
                                  >
                                    <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" />
                                  </button>
                                  
                                  <div className="min-w-0">
                                    <span 
                                      className="text-[9px] font-black px-1.5 py-0.5 rounded text-white mr-2"
                                      style={{ backgroundColor: course?.color || '#3b82f6' }}
                                    >
                                      {course?.code || 'Core'}
                                    </span>
                                    <span className="text-xs text-white/50 line-through truncate">{task.title}</span>
                                  </div>
                                </div>

                                <button 
                                  onClick={() => handleDeleteTask(task.id)}
                                  className="text-white/20 hover:text-red-400 p-1 rounded hover:bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                  title="Delete Task"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* COLUMN 2: Lecture Notes & Board Snaps (5 cols out of 12) */}
                <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-6 shadow-xl flex flex-col">
                  <div className="flex items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5.5 h-5.5 text-emerald-400" />
                      <h4 className="font-extrabold text-lg text-slate-100">Lecture Snaps & Notes</h4>
                    </div>
                    <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-black rounded-full">
                      {filteredNotes.length} Saved
                    </span>
                  </div>

                  <div className="space-y-4 max-h-[700px] overflow-y-auto pr-1">
                    {filteredNotes.map(note => {
                      const course = courses.find(c => c.id === note.courseId);
                      return (
                        <div key={note.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all flex flex-col justify-between shadow-md relative group">
                          
                          <button 
                            onClick={() => handleDeleteNote(note.id)}
                            className="absolute top-4 right-4 text-white/20 hover:text-red-400 p-1.5 rounded-lg hover:bg-white/5 group-hover:opacity-100 opacity-0 transition-all"
                            title="Delete Note"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <div>
                            <div className="flex items-center gap-2.5 mb-2.5 flex-wrap">
                              <span 
                                className="text-[10px] font-black px-1.5 py-0.5 rounded text-white"
                                style={{ backgroundColor: course?.color || '#3b82f6' }}
                              >
                                {course?.code || 'Note'}
                              </span>
                              <span className="text-xs text-indigo-300 font-bold truncate max-w-[120px]">{course?.name}</span>
                              <span className="text-[9px] text-white/30 font-mono ml-auto">{note.date}</span>
                            </div>

                            <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap mb-3 bg-black/20 p-2.5 rounded-xl border border-white/5">
                              {note.content}
                            </p>

                            {note.photos.length > 0 && (
                              <div className="grid grid-cols-1 gap-2">
                                {note.photos.map((photo, pIdx) => (
                                  <div key={pIdx} className="relative rounded-xl overflow-hidden aspect-video border border-white/10 group-hover:border-indigo-500/30 transition-all">
                                    <img 
                                      src={photo} 
                                      alt="Board Snap reference" 
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                                      <span className="text-[9px] text-white/80 font-bold uppercase tracking-wider bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm flex items-center gap-1">
                                        <Camera className="w-3 h-3" /> Lecture Snap
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {filteredNotes.length === 0 && (
                      <div className="py-16 text-center text-white/30 flex flex-col items-center justify-center bg-white/5 rounded-2xl border border-dashed border-white/10">
                        <FileText className="w-10 h-10 mb-2 text-slate-600" />
                        <h4 className="font-bold text-slate-400">No notes captured yet</h4>
                        <p className="text-[11px] text-white/40 max-w-xs mt-1">
                          Type up class takeaways or snap a blackboard photo to keep files organized offline!
                        </p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}



        </main>
      </div>

      {/* MODALS SECTION */}

      {/* Modal 1: Add Course */}
      {isAddCourseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative animate-scale-in">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5 shrink-0">
              <h3 className="font-extrabold text-lg text-slate-100 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" /> Add Course Module
              </h3>
              <button 
                onClick={() => setIsAddCourseOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCourse} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Course Code *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. CS-301" 
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Course Title *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Distributed Databases" 
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Professor Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Dr. Alan Turing" 
                    value={newCourseProf}
                    onChange={(e) => setNewCourseProf(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Course Color</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={newCourseColor}
                      onChange={(e) => setNewCourseColor(e.target.value)}
                      className="w-10 h-10 bg-transparent border-0 cursor-pointer"
                    />
                    <span className="text-xs text-white/40 uppercase font-mono">{newCourseColor}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/5 pt-4">
                <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2">Initial Class Lecture Slot:</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-white/40 block mb-0.5">Day of Week</label>
                    <select 
                      value={newSessionDay}
                      onChange={(e) => setNewSessionDay(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value={1}>Monday</option>
                      <option value={2}>Tuesday</option>
                      <option value={3}>Wednesday</option>
                      <option value={4}>Thursday</option>
                      <option value={5}>Friday</option>
                      <option value={6}>Saturday</option>
                      <option value={0}>Sunday</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-white/40 block mb-0.5">Room Location</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Lab 403" 
                      value={newSessionRoom}
                      onChange={(e) => setNewSessionRoom(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <label className="text-[10px] font-bold text-white/40 block mb-0.5">Start Time (24h)</label>
                    <input 
                      type="time" 
                      value={newSessionStart}
                      onChange={(e) => setNewSessionStart(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-white/40 block mb-0.5">End Time (24h)</label>
                    <input 
                      type="time" 
                      value={newSessionEnd}
                      onChange={(e) => setNewSessionEnd(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsAddCourseOpen(false)}
                  className="w-1/2 py-2.5 bg-white/5 hover:bg-white/10 text-slate-400 font-bold rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="w-1/2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg"
                >
                  Save Module & Slots
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 1.5: Edit Course */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative animate-scale-in">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5 shrink-0">
              <h3 className="font-extrabold text-lg text-slate-100 flex items-center gap-2">
                <Pencil className="w-5 h-5 text-indigo-400" /> Edit Course Module
              </h3>
              <button 
                onClick={() => setEditingCourse(null)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              {/* Course details fields */}
              <form onSubmit={handleUpdateCourse} className="space-y-4 pb-4 border-b border-white/5">
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-1">
                    <label className="text-xs font-bold text-white/60 uppercase block mb-1">Course Code *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. CS-301" 
                      value={editCourseCode}
                      onChange={(e) => setEditCourseCode(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-white/60 uppercase block mb-1">Course Title *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Distributed Databases" 
                      value={editCourseName}
                      onChange={(e) => setEditCourseName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-white/60 uppercase block mb-1">Professor Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Dr. Alan Turing" 
                      value={editCourseProf}
                      onChange={(e) => setEditCourseProf(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-white/60 uppercase block mb-1">Course Color</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={editCourseColor}
                        onChange={(e) => setEditCourseColor(e.target.value)}
                        className="w-10 h-10 bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-xs text-white/40 uppercase font-mono">{editCourseColor}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit" 
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg"
                  >
                    Save Course Details
                  </button>
                </div>
              </form>

              {/* Class schedules/lecture slots management */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2">Class Lecture Slots:</h4>
                  
                  {/* List of current slots */}
                  <div className="space-y-2 mb-4">
                    {sessions.filter(s => s.courseId === editingCourse.id).length > 0 ? (
                      sessions.filter(s => s.courseId === editingCourse.id).map(cs => (
                        <div key={cs.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between gap-4">
                          <div className="text-xs text-slate-200 flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                            <span>
                              {getDayName(cs.dayOfWeek)} {cs.startTime} - {cs.endTime} @ <strong className="text-white font-semibold">{cs.room}</strong>
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSessionInline(cs.id)}
                            className="text-white/40 hover:text-red-400 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                            title="Remove Slot"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-white/30 italic p-3 bg-white/5 rounded-xl border border-white/5 text-center">No active lecture slots for this course module yet.</p>
                    )}
                  </div>
                </div>

                {/* Inline form to add a slot */}
                <form onSubmit={handleAddSessionInline} className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-3">
                  <h5 className="text-[11px] font-black text-indigo-400 uppercase tracking-wider">Quick Add Lecture Slot</h5>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-white/40 block mb-0.5">Day of Week</label>
                      <select 
                        value={editNewSessionDay}
                        onChange={(e) => setEditNewSessionDay(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white"
                      >
                        <option value={1}>Monday</option>
                        <option value={2}>Tuesday</option>
                        <option value={3}>Wednesday</option>
                        <option value={4}>Thursday</option>
                        <option value={5}>Friday</option>
                        <option value={6}>Saturday</option>
                        <option value={0}>Sunday</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-white/40 block mb-0.5">Room Location</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Hall B" 
                        value={editNewSessionRoom}
                        onChange={(e) => setEditNewSessionRoom(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-white/40 block mb-0.5">Start Time (24h)</label>
                      <input 
                        type="time" 
                        value={editNewSessionStart}
                        onChange={(e) => setEditNewSessionStart(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-white/40 block mb-0.5">End Time (24h)</label>
                      <input 
                        type="time" 
                        value={editNewSessionEnd}
                        onChange={(e) => setEditNewSessionEnd(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none text-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/20 rounded-xl text-xs font-bold transition-all"
                    >
                      Add Slot
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="p-6 border-t border-white/5 bg-slate-950/40 flex justify-end">
              <button 
                type="button" 
                onClick={() => setEditingCourse(null)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors"
              >
                Close Editor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Add Task */}
      {isAddTaskOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative animate-scale-in">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5 shrink-0">
              <h3 className="font-extrabold text-lg text-slate-100 flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-indigo-400" /> Add Assignment Task
              </h3>
              <button 
                onClick={() => setIsAddTaskOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-1">Target Course Module</label>
                <select 
                  value={newTaskCourseId}
                  onChange={(e) => setNewTaskCourseId(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {courses.filter(c => c.semesterId === activeSemester?.id).map(c => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-slate-200">{c.code}: {c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-1">Assignment Title *</label>
                <input 
                  type="text" 
                  placeholder="e.g. Lab Hyperparameter Tuning Report" 
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Due Date</label>
                  <input 
                    type="date" 
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Priority Rating</label>
                  <select 
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-1">Task Guidelines / Notes</label>
                <textarea 
                  placeholder="e.g. Read Chapters 4 & 5, compile metrics in a PDF" 
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div className="pt-4 border-t border-white/5 flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsAddTaskOpen(false)}
                  className="w-1/2 py-2.5 bg-white/5 hover:bg-white/10 text-slate-400 font-bold rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="w-1/2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg"
                >
                  Add Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Write Note & Snaps */}
      {isAddNoteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative animate-scale-in">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5 shrink-0">
              <h3 className="font-extrabold text-lg text-slate-100 flex items-center gap-2">
                <Camera className="w-5 h-5 text-indigo-400" /> Write Notes / Attach Snap
              </h3>
              <button 
                onClick={() => setIsAddNoteOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddNote} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-1">Target Course Module</label>
                <select 
                  value={newNoteCourseId}
                  onChange={(e) => setNewNoteCourseId(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {courses.filter(c => c.semesterId === activeSemester?.id).map(c => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-slate-200">{c.code}: {c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-1">Lecture Content / Scribbles *</label>
                <textarea 
                  placeholder="Summarize key equations, theorems, algorithms, or project reminders..." 
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-1">Board Snap Attachment</label>
                <div className="space-y-2">
                  
                  {/* File snap input */}
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-2">
                    <Camera className="w-5 h-5 text-indigo-400 shrink-0 ml-1" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleNotePhotoUpload}
                      className="text-xs text-slate-400 file:mr-4 file:py-1 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
                    />
                  </div>

                  <span className="text-[10px] text-white/30 text-center block">— OR —</span>

                  {/* URL fallback snap */}
                  <input 
                    type="url" 
                    placeholder="Paste board image URL directly..." 
                    value={newNotePhotoUrl}
                    onChange={(e) => setNewNotePhotoUrl(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none"
                  />
                </div>

                {(newNotePhotoFile || newNotePhotoUrl) && (
                  <div className="mt-3 p-2 bg-white/5 rounded-xl border border-white/10 text-xs text-indigo-300 font-semibold flex items-center justify-between">
                    <span>✓ Board Snap attached and ready</span>
                    <button 
                      type="button" 
                      onClick={() => { setNewNotePhotoFile(null); setNewNotePhotoUrl(""); }}
                      className="text-white/40 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/5 flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsAddNoteOpen(false)}
                  className="w-1/2 py-2.5 bg-white/5 hover:bg-white/10 text-slate-400 font-bold rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="w-1/2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg"
                >
                  Save Snap & Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Attach Schedule slot to existing Course */}
      {isAttachSessionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative animate-scale-in">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5 shrink-0">
              <h3 className="font-extrabold text-lg text-slate-100 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" /> Add Course Lecture Slot
              </h3>
              <button 
                onClick={() => setIsAttachSessionOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAttachSession} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-1">Target Course Module</label>
                <select 
                  value={attachSessionCourseId}
                  onChange={(e) => setAttachSessionCourseId(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {courses.filter(c => c.semesterId === activeSemester?.id).map(c => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-slate-200">{c.code}: {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Day of Week</label>
                  <select 
                    value={newSessionDay}
                    onChange={(e) => setNewSessionDay(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none"
                  >
                    <option value={1}>Monday</option>
                    <option value={2}>Tuesday</option>
                    <option value={3}>Wednesday</option>
                    <option value={4}>Thursday</option>
                    <option value={5}>Friday</option>
                    <option value={6}>Saturday</option>
                    <option value={0}>Sunday</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Room Location</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Science Auditorium 2" 
                    value={newSessionRoom}
                    onChange={(e) => setNewSessionRoom(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">Start Time (24h)</label>
                  <input 
                    type="time" 
                    value={newSessionStart}
                    onChange={(e) => setNewSessionStart(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/60 uppercase block mb-1">End Time (24h)</label>
                  <input 
                    type="time" 
                    value={newSessionEnd}
                    onChange={(e) => setNewSessionEnd(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsAttachSessionOpen(false)}
                  className="w-1/2 py-2.5 bg-white/5 hover:bg-white/10 text-slate-400 font-bold rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="w-1/2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg"
                >
                  Save Schedule Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 5: Preset Demotable SVG visual generator */}
      {isDemoPresetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative animate-scale-in">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5 shrink-0">
              <h3 className="font-extrabold text-lg text-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> Official Timetable Print Model
              </h3>
              <button 
                onClick={() => setIsDemoPresetOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <p className="text-sm text-white/60">
                Below is a high-fidelity rendering of a typical university timetable image. You can scan this sample directly to test Gemini's visual OCR capabilities!
              </p>

              {/* Display of raw Vector layout */}
              <div 
                className="border border-white/10 rounded-2xl overflow-hidden shadow-inner bg-slate-950 flex items-center justify-center p-2"
                dangerouslySetInnerHTML={{ __html: mockTimetableSvg }}
              />

              <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                <span className="text-[11px] text-white/30 italic">Preconfigured mock university schedule card.</span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setIsDemoPresetOpen(false)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-400 font-bold rounded-xl text-xs transition-colors"
                  >
                    Close Preview
                  </button>
                  <button 
                    onClick={() => {
                      setIsDemoPresetOpen(false);
                      handleScanSamplePreset();
                    }}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-xl text-xs flex items-center gap-1 shadow-lg shadow-indigo-500/25 transition-transform"
                  >
                    <Sparkles className="w-4 h-4 animate-spin" /> Scan and Import Preset Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Frosted Bottom Docking Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 w-full bg-slate-950/90 backdrop-blur-3xl border-t border-white/10 flex flex-col shadow-[0_-12px_40px_rgba(0,0,0,0.6)]">
        
        {/* Navigation Tabs Bar */}
        <div className="flex justify-around items-center gap-1 p-2 max-w-3xl mx-auto w-full px-4">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl border transition-all duration-300 flex-1 max-w-[120px] ${
              activeTab === 'dashboard' 
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 shadow-lg shadow-indigo-500/10' 
                : 'text-white/40 hover:text-white border-transparent hover:bg-white/5'
            }`}
            title="Dashboard"
          >
            <Clock className="w-5 h-5 stroke-[2]" />
            <span className="text-[9px] sm:text-[10px] font-bold mt-1 tracking-wider uppercase">Dashboard</span>
          </button>

          <button 
            onClick={() => setActiveTab('grid')}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl border transition-all duration-300 flex-1 max-w-[120px] ${
              activeTab === 'grid' 
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 shadow-lg shadow-indigo-500/10' 
                : 'text-white/40 hover:text-white border-transparent hover:bg-white/5'
            }`}
            title="Weekly Grid Schedule"
          >
            <CalendarDays className="w-5 h-5 stroke-[2]" />
            <span className="text-[9px] sm:text-[10px] font-bold mt-1 tracking-wider uppercase">Grid</span>
          </button>

          <button 
            onClick={() => setActiveTab('courses')}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl border transition-all duration-300 flex-1 max-w-[120px] ${
              activeTab === 'courses' 
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 shadow-lg shadow-indigo-500/10' 
                : 'text-white/40 hover:text-white border-transparent hover:bg-white/5'
            }`}
            title="Course Directory & AI Scanner"
          >
            <BookOpen className="w-5 h-5 stroke-[2]" />
            <span className="text-[9px] sm:text-[10px] font-bold mt-1 tracking-wider uppercase">Courses</span>
          </button>

          <button 
            onClick={() => setActiveTab('academics')}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl border transition-all duration-300 flex-1 max-w-[120px] ${
              activeTab === 'academics' 
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 shadow-lg shadow-indigo-500/10' 
                : 'text-white/40 hover:text-white border-transparent hover:bg-white/5'
            }`}
            title="Academics & Study Hub"
          >
            <GraduationCap className="w-5 h-5 stroke-[2]" />
            <span className="text-[9px] sm:text-[10px] font-bold mt-1 tracking-wider uppercase">Academics</span>
          </button>
        </div>

        {/* Persistent Android simulated Notification Bar (Status Indicator) */}
        <footer className="h-10 bg-black/60 border-t border-white/5 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden mr-4">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shrink-0"></div>
            {upNext ? (
              <span className="text-[10px] md:text-xs font-semibold text-slate-300 truncate">
                Next Class: <strong className="text-indigo-300 font-bold">{upNext.course.code}</strong> in Room <strong className="text-slate-100">{upNext.session.room}</strong> ({upNext.relativeDayDesc} in {Math.floor(upNext.minsUntilStart / 60) > 0 ? `${Math.floor(upNext.minsUntilStart / 60)}h ` : ""}{upNext.minsUntilStart % 60}m)
              </span>
            ) : (
              <span className="text-[10px] md:text-xs font-semibold text-white/30 truncate">Next Class: Fully free. No classes ahead!</span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] text-white/30 uppercase tracking-widest font-black shrink-0">
            <span>ClassNav</span>
            <span className="hidden md:inline">●</span>
            <span>Live Sync</span>
          </div>
        </footer>
      </div>

    </div>
  );
}
