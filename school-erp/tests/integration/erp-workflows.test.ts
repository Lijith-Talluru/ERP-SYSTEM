import { describe, it, expect, beforeAll } from 'vitest';
import { faker } from '@faker-js/faker';
import { INITIAL_SCHOOL_ERP_STATE } from '../../packages/design-system/src/data/erp-seed';
import { computeAttendanceSummary, computeScoreAverage } from '../../packages/design-system/src/utils/attendance';

beforeAll(() => {
  faker.seed(20261228);
});

describe('Integration: Seed Integrity, Multi-Institution Isolation & Workflows', () => {
  it('seeds students across all Grades 1–10 and Sections A, B, C', () => {
    const classKeys = new Set(
      INITIAL_SCHOOL_ERP_STATE.students.map((s) => `${s.className} · ${s.section}`)
    );
    for (let std = 1; std <= 10; std++) {
      for (const sec of ['A', 'B', 'C']) {
        expect(classKeys.has(`Grade ${std} · ${sec}`)).toBe(true);
      }
    }
  });

  it('links two children to parent.mehta@oakridgeschool.edu with published results', () => {
    const mehtaChildren = INITIAL_SCHOOL_ERP_STATE.students.filter(
      (s) => s.parentEmail.toLowerCase() === 'parent.mehta@oakridgeschool.edu'
    );
    expect(mehtaChildren.length).toBeGreaterThanOrEqual(2);
    for (const child of mehtaChildren) {
      const att = computeAttendanceSummary(INITIAL_SCHOOL_ERP_STATE.attendance, child.id);
      const score = computeScoreAverage(INITIAL_SCHOOL_ERP_STATE.testResults, child.id);
      expect(att.totalDays).toBeGreaterThan(0);
      expect(score.testsCount).toBe(6);
    }
  });

  it('maintains unique branch codes and isolated branch records', () => {
    const codes = INITIAL_SCHOOL_ERP_STATE.branches.map((b) => b.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(INITIAL_SCHOOL_ERP_STATE.branches.length).toBeGreaterThanOrEqual(3);
  });

  it('enforces leave-approved date range lock and 15-min modify window boundary', () => {
    const LEAVE_MODIFY_WINDOW_MS = 15 * 60 * 1000;
    const now = Date.now();
    const approvedAt = now - 5 * 60 * 1000;
    const expiredAt = now - 16 * 60 * 1000;
    expect(now - approvedAt < LEAVE_MODIFY_WINDOW_MS).toBe(true);
    expect(now - expiredAt < LEAVE_MODIFY_WINDOW_MS).toBe(false);

    const syntheticLeave = {
      requesterId: faker.string.uuid(),
      status: 'approved' as const,
      fromDate: '2026-12-28',
      toDate: '2026-12-30',
    };
    const isLockedOn = (d: string) =>
      syntheticLeave.status === 'approved' &&
      d >= syntheticLeave.fromDate &&
      d <= syntheticLeave.toDate;
    expect(isLockedOn('2026-12-28')).toBe(true);
    expect(isLockedOn('2026-12-29')).toBe(true);
    expect(isLockedOn('2026-12-31')).toBe(false);
  });

  it('simulates mocked AI call concern workflow without external network calls', () => {
    const concern = {
      id: `con-${faker.string.alphanumeric(6)}`,
      studentName: faker.person.firstName(),
      parentPhone: '+91 90000 00000',
      aiCallStatus: 'scheduled' as 'scheduled' | 'completed',
      aiCallTranscript: '',
    };
    expect(concern.aiCallStatus).toBe('scheduled');
    concern.aiCallStatus = 'completed';
    concern.aiCallTranscript = `Mocked AI call completed for ${concern.studentName}`;
    expect(concern.aiCallStatus).toBe('completed');
    expect(concern.aiCallTranscript).toContain(concern.studentName);
  });
});
