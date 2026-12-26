import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { AuthRole } from '@school-erp/auth';
import {
  INITIAL_SCHOOL_ERP_STATE,
  type AttendanceStatus,
  type SchoolErpState,
} from '@school-erp/design-system';
import { LoginScreen } from './src/screens/LoginScreen';
import { StudentHomeScreen } from './src/screens/StudentHomeScreen';
import { TeacherQuickScreen } from './src/screens/TeacherQuickScreen';

export default function App() {
  const [role, setRole] = useState<AuthRole | null>(null);
  const [erpState, setErpState] = useState<SchoolErpState>(INITIAL_SCHOOL_ERP_STATE);

  const today = new Date().toISOString().slice(0, 10);

  const handleSaveAttendance = (
    subjectCode: string,
    entries: Array<{ studentId: string; status: AttendanceStatus }>
  ) => {
    setErpState((prev) => ({
      ...prev,
      attendance: [
        ...entries.map((e) => ({
          id: `att-mob-${Date.now()}-${e.studentId}`,
          studentId: e.studentId,
          date: today,
          subjectCode,
          status: e.status,
          markedBy: 'Mobile Teacher',
        })),
        ...prev.attendance,
      ],
    }));
  };

  const handlePublishMarks = (
    examName: string,
    subjectCode: string,
    studentId: string,
    marksObtained: number
  ) => {
    const sub = erpState.subjects.find((s) => s.code === subjectCode) ?? erpState.subjects[0];
    setErpState((prev) => ({
      ...prev,
      testResults: [
        {
          id: `res-mob-${Date.now()}`,
          examName,
          examType: 'Unit Test',
          subjectCode: sub.code,
          subjectName: sub.name,
          date: today,
          studentId,
          marksObtained,
          maxMarks: 100,
          remarks: 'Uploaded via mobile teacher app.',
          published: true,
          teacherName: sub.teacherName,
        },
        ...prev.testResults,
      ],
    }));
  };

  const handleSubmitLeave = (reason: string) => {
    const stu = erpState.students.find((s) => s.id === erpState.activeStudentId) ?? erpState.students[0];
    setErpState((prev) => ({
      ...prev,
      leaveRequests: [
        {
          id: `lv-mob-${Date.now()}`,
          requesterRole: 'student',
          requesterId: stu.id,
          requesterName: stu.name,
          classOrDept: `${stu.className} · ${stu.section}`,
          fromDate: today,
          toDate: today,
          reason,
          status: 'pending',
          appliedOn: today,
        },
        ...prev.leaveRequests,
      ],
    }));
  };

  const handleRaiseConcern = (subject: string) => {
    const stu = erpState.students.find((s) => s.id === erpState.activeStudentId) ?? erpState.students[0];
    setErpState((prev) => ({
      ...prev,
      concerns: [
        {
          id: `con-mob-${Date.now()}`,
          studentId: stu.id,
          studentName: stu.name,
          className: `${stu.className} · ${stu.section}`,
          parentName: stu.parentName,
          parentPhone: stu.parentPhone,
          category: 'Academics',
          subject,
          message: subject,
          status: 'ai_call_scheduled',
          createdAt: today,
          aiCallStatus: 'scheduled',
        },
        ...prev.concerns,
      ],
    }));
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={role ? 'dark' : 'light'} />
      {!role ? (
        <LoginScreen onAuthenticated={(r) => setRole(r)} />
      ) : role === 'teacher' || role === 'admin' || role === 'super_admin' ? (
        <TeacherQuickScreen
          erpState={erpState}
          onSaveAttendance={handleSaveAttendance}
          onPublishMarks={handlePublishMarks}
          onLogout={() => setRole(null)}
        />
      ) : (
        <StudentHomeScreen
          erpState={erpState}
          isParentMode={role === 'parent'}
          onSubmitLeave={handleSubmitLeave}
          onRaiseConcern={handleRaiseConcern}
          onLogout={() => setRole(null)}
        />
      )}
    </SafeAreaProvider>
  );
}
