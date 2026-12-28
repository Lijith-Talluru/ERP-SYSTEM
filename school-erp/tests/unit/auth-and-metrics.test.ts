import { describe, it, expect, beforeAll } from 'vitest';
import { faker } from '@faker-js/faker';
import {
  validateEmail,
  validatePassword,
  validateSignIn,
  validateSignUp,
  hasValidationErrors,
  getDestinationForRole,
} from '../../packages/auth/src/index';
import {
  getAttendanceUrgency,
  getAttendanceBorderColor,
  getScoreUrgency,
  getLetterGrade,
  computeAttendanceSummary,
  computeScoreAverage,
} from '../../packages/design-system/src/utils/attendance';
import type { AttendanceRecord, TestResultRecord } from '../../packages/design-system/src/types/erp';

beforeAll(() => {
  faker.seed(20261228);
});

describe('Unit: Auth Validation & Role Routing', () => {
  it('validates synthetic valid and invalid emails', () => {
    const validEmail = faker.internet.email({ provider: 'oakridgeschool.edu' });
    expect(validateEmail(validEmail)).toBeUndefined();
    expect(validateEmail('')).toBe('Email address is required.');
    expect(validateEmail('not-an-email')).toBe('Enter a valid school or parent email address.');
    expect(validateEmail('user@domain')).toBe('Enter a valid school or parent email address.');
  });

  it('enforces password length boundaries for sign-in (6) and sign-up (8)', () => {
    expect(validatePassword('')).toBe('Password is required.');
    expect(validatePassword('12345')).toBe('Password must be at least 6 characters long.');
    expect(validatePassword('123456')).toBeUndefined();
    expect(validatePassword('1234567', true)).toBe('Password must be at least 8 characters long.');
    expect(validatePassword('12345678', true)).toBeUndefined();
  });

  it('validates sign-in and sign-up forms with synthetic Faker data', () => {
    const errsOk = validateSignIn({
      email: faker.internet.email(),
      password: faker.internet.password({ length: 10 }),
    });
    expect(hasValidationErrors(errsOk)).toBe(false);

    const errsBad = validateSignIn({ email: 'bad', password: '123' });
    expect(hasValidationErrors(errsBad)).toBe(true);
    expect(errsBad.email).toBeDefined();
    expect(errsBad.password).toBeDefined();

    const parentMissingRoll = validateSignUp({
      role: 'parent',
      fullName: faker.person.fullName(),
      email: faker.internet.email(),
      password: faker.internet.password({ length: 10 }),
    });
    expect(parentMissingRoll.rollNumber).toBe('Student roll number is required.');

    const teacherMissingCode = validateSignUp({
      role: 'teacher',
      fullName: faker.person.fullName(),
      email: faker.internet.email(),
      password: faker.internet.password({ length: 10 }),
    });
    expect(teacherMissingCode.schoolCode).toBe('School code is required.');
  });

  it('maps every supported role to its expected route', () => {
    expect(getDestinationForRole('student')).toBe('/student');
    expect(getDestinationForRole('parent')).toBe('/student');
    expect(getDestinationForRole('teacher')).toBe('/teacher');
    expect(getDestinationForRole('admin')).toBe('/admin');
    expect(getDestinationForRole('super_admin')).toBe('/super-admin');
  });
});

describe('Unit: Attendance & Grading Metrics', () => {
  it('computes urgency levels and border colors across all boundaries', () => {
    expect(getAttendanceUrgency(75)).toBe('plenty');
    expect(getAttendanceUrgency(74)).toBe('half');
    expect(getAttendanceUrgency(50)).toBe('half');
    expect(getAttendanceUrgency(49)).toBe('urgent');

    expect(getAttendanceBorderColor(80)).toBe('#059669');
    expect(getAttendanceBorderColor(60)).toBe('#D97706');
    expect(getAttendanceBorderColor(30)).toBe('#E11D48');

    expect(getScoreUrgency(80)).toBe('plenty');
    expect(getScoreUrgency(60)).toBe('half');
    expect(getScoreUrgency(59)).toBe('urgent');
  });

  it('assigns letter grades accurately at every threshold', () => {
    expect(getLetterGrade(90)).toBe('A+');
    expect(getLetterGrade(89)).toBe('A');
    expect(getLetterGrade(80)).toBe('A');
    expect(getLetterGrade(70)).toBe('B+');
    expect(getLetterGrade(60)).toBe('B');
    expect(getLetterGrade(50)).toBe('C');
    expect(getLetterGrade(35)).toBe('D');
    expect(getLetterGrade(34)).toBe('F');
    expect(getLetterGrade(0)).toBe('F');
  });

  it('computes attendance summary including excused leaves and empty sets', () => {
    expect(computeAttendanceSummary([])).toEqual({
      totalDays: 0,
      presentDays: 0,
      lateDays: 0,
      absentDays: 0,
      excusedDays: 0,
      percentage: 0,
    });

    const records: AttendanceRecord[] = [
      { id: '1', studentId: 's1', date: '2026-12-01', subjectCode: 'MATH', status: 'present', markedBy: 'T1' },
      { id: '2', studentId: 's1', date: '2026-12-02', subjectCode: 'MATH', status: 'late', markedBy: 'T1' },
      { id: '3', studentId: 's1', date: '2026-12-03', subjectCode: 'MATH', status: 'excused', markedBy: 'T1' },
      { id: '4', studentId: 's1', date: '2026-12-04', subjectCode: 'MATH', status: 'absent', markedBy: 'T1' },
    ];
    const summary = computeAttendanceSummary(records, 's1', 'MATH');
    expect(summary.totalDays).toBe(4);
    expect(summary.excusedDays).toBe(1);
    expect(summary.percentage).toBe(75);
  });

  it('computes published score averages and ignores unpublished drafts', () => {
    const results: TestResultRecord[] = [
      {
        id: 'r1',
        examName: 'Unit 1',
        examType: 'Unit Test',
        subjectCode: 'SCI',
        subjectName: 'Science',
        date: '2026-12-10',
        studentId: 's1',
        marksObtained: 90,
        maxMarks: 100,
        remarks: 'Good',
        published: true,
        teacherName: 'Mr. Kulkarni',
      },
      {
        id: 'r2',
        examName: 'Draft',
        examType: 'Unit Test',
        subjectCode: 'SCI',
        subjectName: 'Science',
        date: '2026-12-11',
        studentId: 's1',
        marksObtained: 10,
        maxMarks: 100,
        remarks: 'Unpublished',
        published: false,
        teacherName: 'Mr. Kulkarni',
      },
    ];
    const avg = computeScoreAverage(results, 's1', 'SCI');
    expect(avg.testsCount).toBe(1);
    expect(avg.averagePct).toBe(90);
    expect(avg.grade).toBe('A+');
  });
});
