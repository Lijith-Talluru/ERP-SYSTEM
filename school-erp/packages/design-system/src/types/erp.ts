export type UserRole = 'student' | 'parent' | 'teacher' | 'super_admin';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';
export type ConcernStatus = 'open' | 'ai_call_scheduled' | 'ai_call_completed' | 'resolved';
export type FeeStatus = 'paid' | 'partial' | 'overdue';
export type TenantStatus = 'active' | 'onboarding' | 'suspended';

export interface SubjectInfo {
  id: string;
  code: string;
  name: string;
  monogram: string;
  accentHex: string;
  teacherName: string;
  room: string;
  credits: number;
  summary: string;
}

export interface StudentRecord {
  id: string;
  rollNumber: string;
  name: string;
  className: string; // e.g. 'Grade 10'
  section: string;   // e.g. 'A'
  academicYear: string;
  email: string;
  phone: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  bloodGroup: string;
  dob: string;
  address: string;
  house: string;
  verified: boolean;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  subjectCode: string;
  status: AttendanceStatus;
  markedBy: string;
  note?: string;
}

export interface TestResultRecord {
  id: string;
  examName: string;
  examType: 'Unit Test' | 'Mid Term' | 'Final Exam' | 'Lab Practical';
  subjectCode: string;
  subjectName: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  marksObtained: number;
  maxMarks: number;
  remarks: string;
  published: boolean;
  teacherName: string;
}

export interface LeaveRequestRecord {
  id: string;
  requesterRole: 'student' | 'teacher';
  requesterId: string;
  requesterName: string;
  classOrDept: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: LeaveStatus;
  appliedOn: string;
  reviewedBy?: string;
  reviewedAt?: number;
}

export interface ParentConcernRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  parentName: string;
  parentPhone: string;
  category: 'Attendance' | 'Academics' | 'Behaviour' | 'Transport' | 'Fee' | 'General';
  subject: string;
  message: string;
  status: ConcernStatus;
  createdAt: string;
  aiCallStatus: 'idle' | 'scheduled' | 'calling' | 'completed';
  aiCallScheduledAt?: string;
  aiCallTranscript?: string;
  teacherReply?: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  term: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: FeeStatus;
}

export interface TimetableSlot {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  period: number;
  time: string;
  className: string;
  subjectCode: string;
  subjectName: string;
  teacherName: string;
  room: string;
}

export interface StaffMember {
  id: string;
  empCode: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  assignedClasses: string;
  status: 'active' | 'on_leave';
}

export interface SchoolBranch {
  id: string;
  name: string;
  code: string;
  city: string;
  principal: string;
  studentCount: number;
  teacherCount: number;
  status: TenantStatus;
  plan: 'Primary' | 'K-12 Pro' | 'Enterprise';
}

export interface HolidayEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  type: 'holiday' | 'exam' | 'event' | 'ptm';
  description: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  module: string;
  timestampLabel: string;
}

export interface SchoolErpState {
  schoolName: string;
  academicYear: string;
  activeStudentId: string;
  subjects: SubjectInfo[];
  students: StudentRecord[];
  attendance: AttendanceRecord[];
  testResults: TestResultRecord[];
  leaveRequests: LeaveRequestRecord[];
  concerns: ParentConcernRecord[];
  fees: FeeRecord[];
  timetable: TimetableSlot[];
  staff: StaffMember[];
  branches: SchoolBranch[];
  holidays: HolidayEvent[];
  auditLog: AuditLogEntry[];
}
