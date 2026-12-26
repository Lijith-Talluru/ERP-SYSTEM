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

export interface AuthUserSession {
  name: string;
  email: string;
  username: string;
  role: 'student' | 'parent' | 'teacher' | 'super_admin';
  idCode: string;
  extraOption: string;
  photo: string | null;
}

interface SchoolErpContextValue {
  state: SchoolErpState;
  hydrated: boolean;
  activeRole: 'student' | 'parent' | 'teacher' | 'super_admin';
  authUser: AuthUserSession | null;
  signInUser: (user: AuthUserSession) => void;
  signOutUser: () => void;
  setActiveRole: (role: 'student' | 'parent' | 'teacher' | 'super_admin') => void;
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

export function SchoolErpProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SchoolErpState>(INITIAL_SCHOOL_ERP_STATE);
  const [activeRole, setActiveRole] = useState<'student' | 'parent' | 'teacher' | 'super_admin'>('student');
  const [authUser, setAuthUser] = useState<AuthUserSession | null>(null);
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
    } catch {
      // Ignore quota errors in restricted browsers.
    }
  }, [state, hydrated]);

  const signInUser = useCallback((user: AuthUserSession) => {
    setAuthUser(user);
    setActiveRole(user.role);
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

  const submitLeaveRequest = useCallback(
    (input: Omit<LeaveRequestRecord, 'id' | 'status' | 'appliedOn'>) => {
      setState((prev) => ({
        ...prev,
        leaveRequests: [
          {
            ...input,
            id: `lv-${Date.now()}`,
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
    },
    []
  );

  const reviewLeaveRequest = useCallback((id: string, status: LeaveStatus, reviewedBy: string) => {
    setState((prev) => ({
      ...prev,
      leaveRequests: prev.leaveRequests.map((l) =>
        l.id === id ? { ...l, status, reviewedBy } : l
      ),
      auditLog: appendAudit(prev, reviewedBy, `Marked leave request ${id} as ${status}`, 'Leave'),
    }));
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

  return (
    <SchoolErpContext.Provider
      value={{
        state,
        hydrated,
        activeRole,
        authUser,
        signInUser,
        signOutUser,
        setActiveRole,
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
