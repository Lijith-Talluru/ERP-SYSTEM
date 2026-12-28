'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_SCHOOL_ERP_STATE,
  type AttendanceRecord,
  type AttendanceStatus,
  type FeeRecord,
  type HolidayEvent,
  type LeaveRequestRecord,
  type LeaveStatus,
  type ParentConcernRecord,
  type SchoolBranch,
  type SchoolErpState,
  type StaffMember,
  type StudentRecord,
  type TestResultRecord,
  type TimetableSlot,
} from '@school-erp/design-system';

const STORAGE_KEY = 'oakridge_school_erp_state_v1';
const AUTH_STORAGE_KEY = 'oakridge_school_erp_auth_v1';
const META_STORAGE_KEY = 'oakridge_school_erp_meta_v1';

export interface AuthUserSession {
  name: string;
  email: string;
  username: string;
  role: 'student' | 'parent' | 'teacher' | 'admin' | 'super_admin';
  idCode: string;
  extraOption: string;
  photo: string | null;
}

export const ALL_STANDARDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const ALL_SECTIONS = ['A', 'B', 'C'] as const;
export const ALL_CLASS_SECTIONS: string[] = ALL_STANDARDS.flatMap((std) =>
  ALL_SECTIONS.map((sec) => `Grade ${std} · ${sec}`)
);

export const SUBJECT_LIST = [
  { code: 'ENG', name: 'English' },
  { code: 'TEL', name: 'Telugu' },
  { code: 'HIN', name: 'Hindi' },
  { code: 'MATH', name: 'Maths' },
  { code: 'SST', name: 'Social' },
  { code: 'SCI', name: 'Science' },
] as const;

export interface TeacherAssignment {
  email: string;
  name: string;
  subjectCode: 'ENG' | 'TEL' | 'HIN' | 'MATH' | 'SST' | 'SCI';
  subjectName: string;
  assignedClasses: string[];
  classTeacherOf: string | null;
}

export interface HomeworkItem {
  id: string;
  classKey: string;
  subjectCode: string;
  subjectName: string;
  title: string;
  description: string;
  dueDate: string;
  postedBy: string;
  postedAt: string;
}

export interface PtmBooking {
  id: string;
  studentId: string;
  studentName: string;
  classKey: string;
  parentName: string;
  date: string;
  slotTime: string;
  note: string;
}

export interface TransportInfo {
  routeCode: string;
  busNumber: string;
  stopName: string;
  pickupTime: string;
  dropTime: string;
  driverName: string;
  driverPhone: string;
}

export interface SyllabusItem {
  id: string;
  classKey: string;
  subjectCode: string;
  subjectName: string;
  chapterTitle: string;
  percent: number;
  updatedBy: string;
  updatedAt: string;
}

export interface SubstitutionRecord {
  id: string;
  absentTeacherEmail: string;
  absentTeacherName: string;
  substituteTeacherEmail: string;
  substituteTeacherName: string;
  date: string;
  classes: string[];
}

export interface ClassResultPipelineState {
  subjectsSubmitted: string[];
  classTeacherSubmitted: boolean;
  adminPublished: boolean;
}

export interface LeaveDecisionNotification {
  id: string;
  requesterName: string;
  requesterRole: 'student' | 'teacher';
  status: LeaveStatus;
  kind?: 'applied' | 'decision' | 'reminder';
  reviewedBy: string;
  fromDate: string;
  toDate: string;
  reviewedAt: number;
}

interface SchoolErpContextValue {
  state: SchoolErpState;
  hydrated: boolean;
  activeRole: 'student' | 'parent' | 'teacher' | 'admin' | 'super_admin';
  authUser: AuthUserSession | null;
  lastLeaveDecision: LeaveDecisionNotification | null;
  dismissLeaveDecision: () => void;
  signInUser: (user: AuthUserSession) => void;
  signOutUser: () => void;
  setActiveRole: (role: 'student' | 'parent' | 'teacher' | 'admin' | 'super_admin') => void;
  resultPipeline: Record<string, ClassResultPipelineState>;
  teacherAssignments: TeacherAssignment[];
  homeworkList: HomeworkItem[];
  addHomework: (input: Omit<HomeworkItem, 'id' | 'postedAt'>) => void;
  ptmBookings: PtmBooking[];
  bookPtmSlot: (input: Omit<PtmBooking, 'id'>) => void;
  getStudentTransport: (studentId: string, className: string) => TransportInfo;
  syllabusProgress: SyllabusItem[];
  updateSyllabusProgress: (input: Omit<SyllabusItem, 'id' | 'updatedAt'>) => void;
  substitutions: SubstitutionRecord[];
  assignSubstituteTeacher: (
    absentTeacherEmail: string,
    substituteTeacherEmail: string,
    date: string
  ) => void;
  promoteClassStudents: (fromGrade: number) => number;
  updateTeacherAssignment: (
    email: string,
    patch: { assignedClasses?: string[]; classTeacherOf?: string | null },
    actorName?: string
  ) => void;
  teacherAttendance: Record<string, AttendanceStatus>;
  setTeacherAttendanceStatus: (email: string, status: AttendanceStatus) => void;
  submitSubjectMarks: (
    classKey: string,
    subjectCode: string,
    teacherName: string,
    results: Array<Omit<TestResultRecord, 'id'>>
  ) => void;
  submitClassResultsToAdmin: (classKey: string, classTeacherName: string) => void;
  publishAllClassResults: (adminName: string) => void;
  setActiveStudentId: (id: string) => void;
  markAttendanceBatch: (
    date: string,
    subjectCode: string,
    entries: Array<{ studentId: string; status: AttendanceStatus; note?: string }>,
    markedBy: string
  ) => void;
  addTestResultsBatch: (
    results: Array<Omit<TestResultRecord, 'id'>>,
    actorName?: string
  ) => void;
  submitLeaveRequest: (input: Omit<LeaveRequestRecord, 'id' | 'status' | 'appliedOn'>) => void;
  reviewLeaveRequest: (id: string, status: LeaveStatus, reviewedBy: string) => void;
  raiseConcern: (
    input: Pick<
      ParentConcernRecord,
      'studentId' | 'studentName' | 'className' | 'parentName' | 'parentPhone' | 'category' | 'subject' | 'message'
    >
  ) => ParentConcernRecord;
  triggerAiCallForConcern: (concernId: string) => void;
  replyToConcern: (concernId: string, reply: string) => void;
  updateStudent: (studentId: string, patch: Partial<StudentRecord>) => void;
  addStudent: (student: Omit<StudentRecord, 'id' | 'verified'>) => void;
  recordFeePayment: (feeId: string, addAmount: number) => void;
  addFeeRecord: (fee: Omit<FeeRecord, 'id'>) => void;
  addStaffMember: (staff: Omit<StaffMember, 'id'>) => void;
  addBranch: (branch: Omit<SchoolBranch, 'id'>) => void;
  toggleBranchStatus: (branchId: string) => void;
  addHoliday: (event: Omit<HolidayEvent, 'id'>) => void;
  deleteHoliday: (eventId: string) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  resetDemoData: () => void;
}

const SchoolErpContext = createContext<SchoolErpContextValue | null>(null);

function nowTimeLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const INITIAL_TEACHER_ASSIGNMENTS: TeacherAssignment[] = [
  {
    email: 'english.teacher@oakridgeschool.edu',
    name: 'Ms. Ananya Rao',
    subjectCode: 'ENG',
    subjectName: 'English',
    assignedClasses: ['Grade 10 · A', 'Grade 9 · A', 'Grade 8 · A'],
    classTeacherOf: 'Grade 10 · A',
  },
  {
    email: 'telugu.teacher@oakridgeschool.edu',
    name: 'Mrs. Lakshmi Devi',
    subjectCode: 'TEL',
    subjectName: 'Telugu',
    assignedClasses: ['Grade 10 · A', 'Grade 10 · B'],
    classTeacherOf: 'Grade 10 · B',
  },
  {
    email: 'hindi.teacher@oakridgeschool.edu',
    name: 'Mr. Vivek Sharma',
    subjectCode: 'HIN',
    subjectName: 'Hindi',
    assignedClasses: ['Grade 10 · A', 'Grade 9 · B'],
    classTeacherOf: null,
  },
  {
    email: 'maths.teacher@oakridgeschool.edu',
    name: 'Mrs. Priya Nair',
    subjectCode: 'MATH',
    subjectName: 'Mathematics',
    assignedClasses: ['Grade 10 · A', 'Grade 10 · B', 'Grade 9 · A'],
    classTeacherOf: null,
  },
  {
    email: 'social.teacher@oakridgeschool.edu',
    name: 'Mrs. Meera Joshi',
    subjectCode: 'SST',
    subjectName: 'Social Studies',
    assignedClasses: ['Grade 10 · A', 'Grade 10 · B'],
    classTeacherOf: null,
  },
  {
    email: 'science.teacher@oakridgeschool.edu',
    name: 'Mr. Rohan Kulkarni',
    subjectCode: 'SCI',
    subjectName: 'Science',
    assignedClasses: ['Grade 10 · A', 'Grade 10 · C'],
    classTeacherOf: null,
  },
];

const INITIAL_PIPELINE: Record<string, ClassResultPipelineState> = {
  'Grade 10 · A': {
    subjectsSubmitted: ['ENG', 'TEL', 'MATH', 'SST', 'SCI'],
    classTeacherSubmitted: false,
    adminPublished: false,
  },
  'Grade 10 · B': {
    subjectsSubmitted: ['ENG', 'TEL', 'HIN', 'MATH', 'SST', 'SCI'],
    classTeacherSubmitted: true,
    adminPublished: false,
  },
};

const INITIAL_HOMEWORK: HomeworkItem[] = [
  {
    id: 'hw-1',
    classKey: 'Grade 10 · A',
    subjectCode: 'ENG',
    subjectName: 'English',
    title: 'Analytical Essay: Modern Prose',
    description: 'Write a 400-word analytical response on Chapter 4 and submit in tomorrow’s class.',
    dueDate: '2026-12-28',
    postedBy: 'Ms. Ananya Rao',
    postedAt: 'Today, 09:30 AM',
  },
  {
    id: 'hw-2',
    classKey: 'Grade 10 · A',
    subjectCode: 'MATH',
    subjectName: 'Maths',
    title: 'Trigonometry Practice Sheet 3',
    description: 'Complete Exercise 8.4 questions 1–10 in your Maths notebook.',
    dueDate: '2026-12-29',
    postedBy: 'Mrs. Priya Nair',
    postedAt: 'Yesterday',
  },
];

export function SchoolErpProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SchoolErpState>(INITIAL_SCHOOL_ERP_STATE);
  const [activeRole, setActiveRole] = useState<'student' | 'parent' | 'teacher' | 'admin' | 'super_admin'>('parent');
  const [authUser, setAuthUser] = useState<AuthUserSession | null>(null);
  const [lastLeaveDecision, setLastLeaveDecision] = useState<LeaveDecisionNotification | null>(null);
  const [resultPipeline, setResultPipeline] = useState<Record<string, ClassResultPipelineState>>(INITIAL_PIPELINE);
  const [teacherAssignments, setTeacherAssignments] = useState<TeacherAssignment[]>(INITIAL_TEACHER_ASSIGNMENTS);
  const [homeworkList, setHomeworkList] = useState<HomeworkItem[]>(INITIAL_HOMEWORK);
  const [ptmBookings, setPtmBookings] = useState<PtmBooking[]>([
    {
      id: 'ptm-1',
      studentId: 'stu-1',
      studentName: 'Aarav',
      classKey: 'Grade 10 · A',
      parentName: 'Rajesh Verma',
      date: '2027-01-09',
      slotTime: '10:00 AM',
      note: 'Review Term 2 preparation',
    },
  ]);
  const [syllabusProgress, setSyllabusProgress] = useState<SyllabusItem[]>([
    {
      id: 'syl-1',
      classKey: 'Grade 10 · A',
      subjectCode: 'ENG',
      subjectName: 'English',
      chapterTitle: 'Unit 6: Analytical Essays & Literature',
      percent: 82,
      updatedBy: 'Ms. Ananya Rao',
      updatedAt: 'Today',
    },
    {
      id: 'syl-2',
      classKey: 'Grade 10 · A',
      subjectCode: 'MATH',
      subjectName: 'Mathematics',
      chapterTitle: 'Chapter 8: Trigonometry Applications',
      percent: 76,
      updatedBy: 'Mrs. Priya Nair',
      updatedAt: 'Yesterday',
    },
  ]);
  const [substitutions, setSubstitutions] = useState<SubstitutionRecord[]>([]);
  const [teacherAttendance, setTeacherAttendance] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(INITIAL_TEACHER_ASSIGNMENTS.map((t) => [t.email, 'present' as AttendanceStatus]))
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SchoolErpState;
        if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.attendance)) {
          setState(parsed);
        }
      }
      const savedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (savedAuth) {
        const parsedAuth = JSON.parse(savedAuth) as AuthUserSession;
        if (parsedAuth && parsedAuth.role) {
          setAuthUser(parsedAuth);
          setActiveRole(parsedAuth.role);
        }
      }
      const savedMeta = window.localStorage.getItem(META_STORAGE_KEY);
      if (savedMeta) {
        const parsedMeta = JSON.parse(savedMeta) as {
          resultPipeline?: Record<string, ClassResultPipelineState>;
          teacherAssignments?: TeacherAssignment[];
          homeworkList?: HomeworkItem[];
          ptmBookings?: PtmBooking[];
          syllabusProgress?: SyllabusItem[];
          substitutions?: SubstitutionRecord[];
        };
        if (parsedMeta.resultPipeline) setResultPipeline(parsedMeta.resultPipeline);
        if (Array.isArray(parsedMeta.teacherAssignments) && parsedMeta.teacherAssignments.length > 0) {
          setTeacherAssignments(parsedMeta.teacherAssignments);
        }
        if (Array.isArray(parsedMeta.homeworkList)) {
          setHomeworkList(parsedMeta.homeworkList);
        }
        if (Array.isArray(parsedMeta.ptmBookings)) setPtmBookings(parsedMeta.ptmBookings);
        if (Array.isArray(parsedMeta.syllabusProgress)) setSyllabusProgress(parsedMeta.syllabusProgress);
        if (Array.isArray(parsedMeta.substitutions)) setSubstitutions(parsedMeta.substitutions);
      }
    } catch {
      // Fallback to initial seed state if localStorage is unavailable or corrupt.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.localStorage.setItem(
        META_STORAGE_KEY,
        JSON.stringify({
          resultPipeline,
          teacherAssignments,
          homeworkList,
          ptmBookings,
          syllabusProgress,
          substitutions,
        })
      );
    } catch {
      // Ignore quota errors in restricted browsers.
    }
  }, [state, resultPipeline, teacherAssignments, homeworkList, ptmBookings, syllabusProgress, substitutions, hydrated]);

  const signInUser = useCallback((user: AuthUserSession) => {
    setAuthUser(user);
    setActiveRole(user.role);
    if (user.role === 'parent' && user.email) {
      setState((prev) => {
        const matchedChild = prev.students.find(
          (s) => s.parentEmail.toLowerCase() === user.email.toLowerCase()
        );
        return matchedChild ? { ...prev, activeStudentId: matchedChild.id } : prev;
      });
    }
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  }, []);

  const signOutUser = useCallback(() => {
    setAuthUser(null);
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const appendAudit = (
    prev: SchoolErpState,
    actor: string,
    action: string,
    module: string
  ) => [
    {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor,
      action,
      module,
      timestampLabel: 'Just now',
    },
    ...prev.auditLog.slice(0, 19),
  ];

  const setActiveStudentId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeStudentId: id }));
  }, []);

  const markAttendanceBatch = useCallback(
    (
      date: string,
      subjectCode: string,
      entries: Array<{ studentId: string; status: AttendanceStatus; note?: string }>,
      markedBy: string
    ) => {
      setState((prev) => {
        const entryMap = new Map(entries.map((e) => [e.studentId, e]));
        const retained = prev.attendance.filter(
          (r) => !(r.date === date && r.subjectCode === subjectCode && entryMap.has(r.studentId))
        );
        const created: AttendanceRecord[] = entries.map((e) => ({
          id: `att-${date}-${subjectCode}-${e.studentId}`,
          studentId: e.studentId,
          date,
          subjectCode,
          status: e.status,
          markedBy,
          note: e.note,
        }));
        return {
          ...prev,
          attendance: [...created, ...retained],
          auditLog: appendAudit(
            prev,
            markedBy,
            `Marked ${subjectCode} attendance for ${entries.length} students on ${date}`,
            'Attendance'
          ),
        };
      });
    },
    []
  );

  const addTestResultsBatch = useCallback(
    (results: Array<Omit<TestResultRecord, 'id'>>, actorName = 'Teacher') => {
      setState((prev) => {
        const created: TestResultRecord[] = results.map((r, i) => ({
          ...r,
          id: `res-${Date.now()}-${i}`,
        }));
        // Replace existing result for same exam + subject + student
        const keys = new Set(created.map((c) => `${c.examName}|${c.subjectCode}|${c.studentId}`));
        const retained = prev.testResults.filter(
          (r) => !keys.has(`${r.examName}|${r.subjectCode}|${r.studentId}`)
        );
        return {
          ...prev,
          testResults: [...created, ...retained],
          auditLog: appendAudit(
            prev,
            actorName,
            `Uploaded ${created.length} marks entries (${created[0]?.examName ?? 'Exam'} · ${created[0]?.subjectCode ?? ''})`,
            'Test Results'
          ),
        };
      });
    },
    []
  );

  const addHomework = useCallback((input: Omit<HomeworkItem, 'id' | 'postedAt'>) => {
    const item: HomeworkItem = {
      ...input,
      id: `hw-${Date.now()}`,
      postedAt: `Today, ${nowTimeLabel()}`,
    };
    setHomeworkList((prev) => [item, ...prev]);
    setState((prev) => ({
      ...prev,
      auditLog: appendAudit(
        prev,
        input.postedBy,
        `Posted ${input.subjectName} homework for ${input.classKey}: ${input.title}`,
        'Homework'
      ),
    }));
  }, []);

  const updateTeacherAssignment = useCallback(
    (
      email: string,
      patch: { assignedClasses?: string[]; classTeacherOf?: string | null },
      actorName = 'Admin'
    ) => {
      setTeacherAssignments((prev) =>
        prev.map((t) =>
          t.email.toLowerCase() === email.toLowerCase()
            ? {
                ...t,
                assignedClasses: patch.assignedClasses ?? t.assignedClasses,
                classTeacherOf:
                  patch.classTeacherOf !== undefined ? patch.classTeacherOf : t.classTeacherOf,
              }
            : t
        )
      );
      setState((prev) => ({
        ...prev,
        auditLog: appendAudit(
          prev,
          actorName,
          `Updated class & section assignment for ${email}`,
          'Teacher Assignment'
        ),
      }));
    },
    []
  );

  const setTeacherAttendanceStatus = useCallback((email: string, status: AttendanceStatus) => {
    setTeacherAttendance((prev) => ({ ...prev, [email]: status }));
  }, []);

  const submitSubjectMarks = useCallback(
    (
      classKey: string,
      subjectCode: string,
      teacherName: string,
      results: Array<Omit<TestResultRecord, 'id'>>
    ) => {
      addTestResultsBatch(
        results.map((r) => ({ ...r, published: false })),
        teacherName
      );
      setResultPipeline((prev) => {
        const cur = prev[classKey] ?? {
          subjectsSubmitted: [],
          classTeacherSubmitted: false,
          adminPublished: false,
        };
        const nextSubjects = cur.subjectsSubmitted.includes(subjectCode)
          ? cur.subjectsSubmitted
          : [...cur.subjectsSubmitted, subjectCode];
        return {
          ...prev,
          [classKey]: {
            ...cur,
            subjectsSubmitted: nextSubjects,
            adminPublished: false,
          },
        };
      });
    },
    [addTestResultsBatch]
  );

  const submitClassResultsToAdmin = useCallback((classKey: string, classTeacherName: string) => {
    setResultPipeline((prev) => {
      const cur = prev[classKey] ?? {
        subjectsSubmitted: [],
        classTeacherSubmitted: false,
        adminPublished: false,
      };
      return {
        ...prev,
        [classKey]: { ...cur, classTeacherSubmitted: true },
      };
    });
    setState((prev) => ({
      ...prev,
      auditLog: appendAudit(
        prev,
        classTeacherName,
        `Class teacher submitted consolidated results for ${classKey} to Admin`,
        'Test Results'
      ),
    }));
  }, []);

  const publishAllClassResults = useCallback((adminName: string) => {
    setResultPipeline((prev) => {
      const next: Record<string, ClassResultPipelineState> = {};
      for (const [k, val] of Object.entries(prev)) {
        next[k] = { ...val, classTeacherSubmitted: true, adminPublished: true };
      }
      return next;
    });
    setState((prev) => ({
      ...prev,
      testResults: prev.testResults.map((r) => ({ ...r, published: true })),
      auditLog: appendAudit(
        prev,
        adminName,
        'Admin published verified results for ALL classes to Student/Parent portals',
        'Test Results'
      ),
    }));
  }, []);

  const submitLeaveRequest = useCallback(
    (input: Omit<LeaveRequestRecord, 'id' | 'status' | 'appliedOn'>) => {
      const id = `lv-${Date.now()}`;
      const now = Date.now();
      setState((prev) => ({
        ...prev,
        leaveRequests: [
          {
            ...input,
            id,
            status: 'pending',
            appliedOn: todayIso(),
          },
          ...prev.leaveRequests,
        ],
        auditLog: appendAudit(
          prev,
          input.requesterName,
          `Submitted ${input.requesterRole} leave request (${input.fromDate} → ${input.toDate})`,
          'Leave'
        ),
      }));

      // Immediate popup when anybody applies for leave
      setLastLeaveDecision({
        id,
        requesterName: input.requesterName,
        requesterRole: input.requesterRole,
        status: 'pending',
        kind: 'applied',
        reviewedBy: 'Awaiting Admin Review',
        fromDate: input.fromDate,
        toDate: input.toDate,
        reviewedAt: now,
      });

      // Scheduled reminder notification (simulating 4h-prior random-time reminder if still pending)
      const randomDelayMs = 15000 + Math.floor(Math.random() * 12000);
      window.setTimeout(() => {
        setState((prev) => {
          const stillPending = prev.leaveRequests.find((l) => l.id === id && l.status === 'pending');
          if (stillPending) {
            setLastLeaveDecision({
              id,
              requesterName: stillPending.requesterName,
              requesterRole: stillPending.requesterRole,
              status: 'pending',
              kind: 'reminder',
              reviewedBy: 'Reminder · 4 hrs before leave',
              fromDate: stillPending.fromDate,
              toDate: stillPending.toDate,
              reviewedAt: Date.now(),
            });
          }
          return prev;
        });
      }, randomDelayMs);
    },
    []
  );

  const dismissLeaveDecision = useCallback(() => {
    setLastLeaveDecision(null);
  }, []);

  const reviewLeaveRequest = useCallback((id: string, status: LeaveStatus, reviewedBy: string) => {
    const now = Date.now();
    setState((prev) => {
      const target = prev.leaveRequests.find((l) => l.id === id);
      if (target) {
        setLastLeaveDecision({
          id: target.id,
          requesterName: target.requesterName,
          requesterRole: target.requesterRole,
          status,
          kind: 'decision',
          reviewedBy,
          fromDate: target.fromDate,
          toDate: target.toDate,
          reviewedAt: now,
        });
      }
      return {
        ...prev,
        leaveRequests: prev.leaveRequests.map((l) =>
          l.id === id ? { ...l, status, reviewedBy, reviewedAt: now } : l
        ),
        auditLog: appendAudit(prev, reviewedBy, `Marked leave request ${id} as ${status}`, 'Leave'),
      };
    });
  }, []);

  const raiseConcern = useCallback(
    (
      input: Pick<
        ParentConcernRecord,
        'studentId' | 'studentName' | 'className' | 'parentName' | 'parentPhone' | 'category' | 'subject' | 'message'
      >
    ): ParentConcernRecord => {
      const created: ParentConcernRecord = {
        ...input,
        id: `con-${Date.now()}`,
        status: 'ai_call_scheduled',
        createdAt: `${todayIso()} ${nowTimeLabel()}`,
        aiCallStatus: 'scheduled',
        aiCallScheduledAt: `Today, within 5 mins (${input.parentPhone})`,
        aiCallTranscript:
          'Automated AI Voice Agent queued to call parent to acknowledge concern, collect details, and schedule a teacher callback if needed.',
      };
      setState((prev) => ({
        ...prev,
        concerns: [created, ...prev.concerns],
        auditLog: appendAudit(
          prev,
          input.parentName,
          `Raised ${input.category} concern for ${input.studentName} (AI call queued)`,
          'Concerns'
        ),
      }));
      return created;
    },
    []
  );

  const triggerAiCallForConcern = useCallback((concernId: string) => {
    setState((prev) => ({
      ...prev,
      concerns: prev.concerns.map((c) =>
        c.id === concernId
          ? {
              ...c,
              status: 'ai_call_completed',
              aiCallStatus: 'completed',
              aiCallScheduledAt: `${todayIso()} ${nowTimeLabel()}`,
              aiCallTranscript: `AI Voice Agent completed automated call to ${c.parentName} (${c.parentPhone}): Verified concern "${c.subject}" regarding ${c.studentName}. Summarized key points for the class coordinator and sent an SMS confirmation with follow-up timing.`,
            }
          : c
      ),
      auditLog: appendAudit(
        prev,
        'AI Voice Agent',
        `Completed automated parent follow-up call for concern ${concernId}`,
        'Concerns'
      ),
    }));
  }, []);

  const replyToConcern = useCallback((concernId: string, reply: string) => {
    setState((prev) => ({
      ...prev,
      concerns: prev.concerns.map((c) =>
        c.id === concernId
          ? { ...c, teacherReply: reply, status: 'resolved' }
          : c
      ),
      auditLog: appendAudit(prev, 'Class Coordinator', `Resolved parent concern ${concernId}`, 'Concerns'),
    }));
  }, []);

  const updateStudent = useCallback((studentId: string, patch: Partial<StudentRecord>) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
      auditLog: appendAudit(prev, 'Portal User', `Updated personal details for ${studentId}`, 'Students'),
    }));
  }, []);

  const addStudent = useCallback((student: Omit<StudentRecord, 'id' | 'verified'>) => {
    setState((prev) => ({
      ...prev,
      students: [
        ...prev.students,
        { ...student, id: `stu-${Date.now()}`, verified: true },
      ],
      auditLog: appendAudit(prev, 'Admin', `Enrolled new student ${student.name} (${student.rollNumber})`, 'Students'),
    }));
  }, []);

  const recordFeePayment = useCallback((feeId: string, addAmount: number) => {
    setState((prev) => ({
      ...prev,
      fees: prev.fees.map((f) => {
        if (f.id !== feeId) return f;
        const paid = Math.min(f.amount, f.paidAmount + addAmount);
        return {
          ...f,
          paidAmount: paid,
          status: paid >= f.amount ? 'paid' : paid > 0 ? 'partial' : f.status,
        };
      }),
      auditLog: appendAudit(prev, 'Super Admin', `Recorded fee payment for ${feeId}`, 'Fees'),
    }));
  }, []);

  const addFeeRecord = useCallback((fee: Omit<FeeRecord, 'id'>) => {
    setState((prev) => ({
      ...prev,
      fees: [{ ...fee, id: `fee-${Date.now()}` }, ...prev.fees],
      auditLog: appendAudit(prev, 'Super Admin', `Added fee invoice for ${fee.studentName}`, 'Fees'),
    }));
  }, []);

  const addStaffMember = useCallback((staff: Omit<StaffMember, 'id'>) => {
    setState((prev) => ({
      ...prev,
      staff: [{ ...staff, id: `stf-${Date.now()}` }, ...prev.staff],
      auditLog: appendAudit(prev, 'Super Admin', `Added faculty member ${staff.name}`, 'Staff'),
    }));
  }, []);

  const addBranch = useCallback((branch: Omit<SchoolBranch, 'id'>) => {
    setState((prev) => ({
      ...prev,
      branches: [{ ...branch, id: `br-${Date.now()}` }, ...prev.branches],
      auditLog: appendAudit(prev, 'Super Admin', `Provisioned campus ${branch.name}`, 'School'),
    }));
  }, []);

  const toggleBranchStatus = useCallback((branchId: string) => {
    setState((prev) => ({
      ...prev,
      branches: prev.branches.map((b) =>
        b.id === branchId
          ? { ...b, status: b.status === 'suspended' ? 'active' : 'suspended' }
          : b
      ),
    }));
  }, []);

  const addHoliday = useCallback((event: Omit<HolidayEvent, 'id'>) => {
    setState((prev) => ({
      ...prev,
      holidays: [...prev.holidays, { ...event, id: `hol-${Date.now()}` }].sort((a, b) =>
        a.date.localeCompare(b.date)
      ),
      auditLog: appendAudit(prev, 'Super Admin', `Added calendar event: ${event.title}`, 'Calendar'),
    }));
  }, []);

  const deleteHoliday = useCallback((eventId: string) => {
    setState((prev) => ({
      ...prev,
      holidays: prev.holidays.filter((h) => h.id !== eventId),
    }));
  }, []);

  const addTimetableSlot = useCallback((slot: Omit<TimetableSlot, 'id'>) => {
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, { ...slot, id: `tt-${Date.now()}` }],
      auditLog: appendAudit(prev, 'Super Admin', `Updated timetable slot: ${slot.day} P${slot.period}`, 'Timetable'),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(INITIAL_SCHOOL_ERP_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const bookPtmSlot = useCallback((input: Omit<PtmBooking, 'id'>) => {
    setPtmBookings((prev) => [
      { ...input, id: `ptm-${Date.now()}` },
      ...prev.filter((b) => !(b.studentId === input.studentId && b.date === input.date)),
    ]);
    setState((prev) => ({
      ...prev,
      auditLog: appendAudit(prev, input.parentName, `Booked PTM slot ${input.slotTime} on ${input.date} for ${input.studentName}`, 'PTM'),
    }));
  }, []);

  const getStudentTransport = useCallback((studentId: string, className: string): TransportInfo => {
    const routes: TransportInfo[] = [
      { routeCode: 'Route R-04', busNumber: 'KA-01-ER-4404', stopName: 'Whitefield Main Gate', pickupTime: '07:25 AM', dropTime: '03:45 PM', driverName: 'Ramesh Gowda', driverPhone: '+91 98450 22104' },
      { routeCode: 'Route R-07', busNumber: 'KA-01-ER-4407', stopName: 'Indiranagar 100ft Rd', pickupTime: '07:35 AM', dropTime: '03:50 PM', driverName: 'Suresh Babu', driverPhone: '+91 98450 22107' },
      { routeCode: 'Route R-02', busNumber: 'KA-01-ER-4402', stopName: 'HSR Layout Sector 2', pickupTime: '07:20 AM', dropTime: '03:40 PM', driverName: 'Mahesh Kumar', driverPhone: '+91 98450 22102' },
    ];
    const hash = (studentId + className).split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return routes[hash % routes.length];
  }, []);

  const updateSyllabusProgress = useCallback((input: Omit<SyllabusItem, 'id' | 'updatedAt'>) => {
    setSyllabusProgress((prev) => [
      { ...input, id: `syl-${Date.now()}`, updatedAt: 'Just now' },
      ...prev.filter((s) => !(s.classKey === input.classKey && s.subjectCode === input.subjectCode)),
    ]);
    setState((prev) => ({
      ...prev,
      auditLog: appendAudit(prev, input.updatedBy, `Updated ${input.subjectName} (${input.classKey}) syllabus to ${input.percent}%`, 'Academics'),
    }));
  }, []);

  const assignSubstituteTeacher = useCallback(
    (absentTeacherEmail: string, substituteTeacherEmail: string, date: string) => {
      const absent = teacherAssignments.find((t) => t.email === absentTeacherEmail);
      const sub = teacherAssignments.find((t) => t.email === substituteTeacherEmail);
      if (!absent || !sub) return;
      setSubstitutions((prev) => [
        {
          id: `sub-${Date.now()}`,
          absentTeacherEmail: absent.email,
          absentTeacherName: absent.name,
          substituteTeacherEmail: sub.email,
          substituteTeacherName: sub.name,
          date,
          classes: absent.assignedClasses,
        },
        ...prev.filter((s) => !(s.absentTeacherEmail === absent.email && s.date === date)),
      ]);
      setState((prev) => ({
        ...prev,
        auditLog: appendAudit(prev, 'Super Admin', `Assigned ${sub.name} as substitute for ${absent.name} (${date})`, 'Staff'),
      }));
    },
    [teacherAssignments]
  );

  const promoteClassStudents = useCallback(
    (fromGrade: number): number => {
      if (fromGrade < 1 || fromGrade >= 10) return 0;
      const fromLabel = `Grade ${fromGrade}`;
      const toLabel = `Grade ${fromGrade + 1}`;
      let count = 0;
      setState((prev) => {
        const updated = prev.students.map((s) => {
          if (s.className === fromLabel) {
            count += 1;
            return { ...s, className: toLabel };
          }
          return s;
        });
        return {
          ...prev,
          students: updated,
          auditLog: appendAudit(prev, 'Super Admin', `Promoted ${count} students from ${fromLabel} to ${toLabel}`, 'Promotion'),
        };
      });
      return count;
    },
    []
  );

  return (
    <SchoolErpContext.Provider
      value={{
        state,
        hydrated,
        activeRole,
        authUser,
        lastLeaveDecision,
        dismissLeaveDecision,
        signInUser,
        signOutUser,
        setActiveRole,
        resultPipeline,
        teacherAssignments,
        teacherAttendance,
        setTeacherAttendanceStatus,
        homeworkList,
        addHomework,
        ptmBookings,
        bookPtmSlot,
        getStudentTransport,
        syllabusProgress,
        updateSyllabusProgress,
        substitutions,
        assignSubstituteTeacher,
        promoteClassStudents,
        updateTeacherAssignment,
        submitSubjectMarks,
        submitClassResultsToAdmin,
        publishAllClassResults,
        setActiveStudentId,
        markAttendanceBatch,
        addTestResultsBatch,
        submitLeaveRequest,
        reviewLeaveRequest,
        raiseConcern,
        triggerAiCallForConcern,
        replyToConcern,
        updateStudent,
        addStudent,
        recordFeePayment,
        addFeeRecord,
        addStaffMember,
        addBranch,
        toggleBranchStatus,
        addHoliday,
        deleteHoliday,
        addTimetableSlot,
        resetDemoData,
      }}
    >
      {children}
    </SchoolErpContext.Provider>
  );
}

export function useSchoolErp(): SchoolErpContextValue {
  const ctx = useContext(SchoolErpContext);
  if (!ctx) throw new Error('useSchoolErp must be used inside SchoolErpProvider');
  return ctx;
}
