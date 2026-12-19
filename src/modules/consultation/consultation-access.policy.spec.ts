import {
  BookingStatus,
  ConsultationType,
} from '../booking/entities/booking.entity';

import {
  computeConsultationWindow,
  describeConsultationState,
  evaluateJoin,
  IJoinPolicyInput,
} from './consultation-access.policy';
import {
  ConsultationReason,
  ConsultationSessionStatus,
} from './consultation.enums';

const START = new Date('2026-12-14T09:00:00.000Z');
const END = new Date('2026-12-14T09:30:00.000Z');
const window = computeConsultationWindow(START, END);
const minutes = (base: Date, delta: number) =>
  new Date(base.getTime() + delta * 60_000);

const input = (
  overrides: Partial<IJoinPolicyInput> = {},
): IJoinPolicyInput => ({
  booking: {
    consultation_type: ConsultationType.VIDEO,
    status: BookingStatus.CONFIRMED,
    is_paid: false,
  },
  window,
  latestSessionStatus: null,
  requirePayment: false,
  now: START,
  ...overrides,
});

describe('computeConsultationWindow', () => {
  it('opens 10 minutes before the start and closes 15 after the end', () => {
    expect(window.opensAt).toEqual(minutes(START, -10));
    expect(window.closesAt).toEqual(minutes(END, 15));
  });
});

describe('evaluateJoin', () => {
  it('allows a confirmed video booking inside the window', () => {
    expect(evaluateJoin(input())).toEqual({ allowed: true });
  });

  it('is inclusive at both boundaries and strict one second outside', () => {
    expect(evaluateJoin(input({ now: window.opensAt })).allowed).toBe(true);
    expect(evaluateJoin(input({ now: window.closesAt })).allowed).toBe(true);
    expect(
      evaluateJoin(input({ now: new Date(window.opensAt.getTime() - 1000) })),
    ).toEqual({ allowed: false, reason: ConsultationReason.TOO_EARLY });
    expect(
      evaluateJoin(input({ now: new Date(window.closesAt.getTime() + 1000) })),
    ).toEqual({ allowed: false, reason: ConsultationReason.WINDOW_CLOSED });
  });

  it.each([
    [BookingStatus.PENDING, ConsultationReason.NOT_CONFIRMED],
    [BookingStatus.CANCELLED, ConsultationReason.NOT_CONFIRMED],
    [BookingStatus.COMPLETED, ConsultationReason.SESSION_ENDED],
  ])('refuses a %s booking', (status, reason) => {
    expect(
      evaluateJoin(input({ booking: { ...input().booking, status } })),
    ).toEqual({ allowed: false, reason });
  });

  it('refuses a chat booking', () => {
    expect(
      evaluateJoin(
        input({
          booking: {
            ...input().booking,
            consultation_type: ConsultationType.CHAT,
          },
        }),
      ),
    ).toEqual({ allowed: false, reason: ConsultationReason.NOT_VIDEO });
  });

  it.each([
    ConsultationSessionStatus.ENDED,
    ConsultationSessionStatus.EXPIRED,
    ConsultationSessionStatus.CANCELLED,
    ConsultationSessionStatus.FAILED,
  ])('refuses once the latest session is %s', (latestSessionStatus) => {
    expect(evaluateJoin(input({ latestSessionStatus }))).toEqual({
      allowed: false,
      reason: ConsultationReason.SESSION_ENDED,
    });
  });

  it.each([
    ConsultationSessionStatus.SCHEDULED,
    ConsultationSessionStatus.LIVE,
  ])('allows rejoining a %s session', (latestSessionStatus) => {
    expect(evaluateJoin(input({ latestSessionStatus })).allowed).toBe(true);
  });

  it('enforces payment only when the flag is on', () => {
    expect(evaluateJoin(input({ requirePayment: false })).allowed).toBe(true);
    expect(evaluateJoin(input({ requirePayment: true }))).toEqual({
      allowed: false,
      reason: ConsultationReason.UNPAID,
    });
    expect(
      evaluateJoin(
        input({
          requirePayment: true,
          booking: { ...input().booking, is_paid: true },
        }),
      ).allowed,
    ).toBe(true);
  });
});

describe('describeConsultationState', () => {
  it('maps decisions to a state a client can render directly', () => {
    expect(
      describeConsultationState(input({ now: minutes(START, -60) })),
    ).toEqual({
      state: 'upcoming',
      canJoin: false,
      reason: ConsultationReason.TOO_EARLY,
    });
    expect(describeConsultationState(input()).state).toBe('open');
    expect(
      describeConsultationState(
        input({ latestSessionStatus: ConsultationSessionStatus.LIVE }),
      ).state,
    ).toBe('in_progress');
    expect(
      describeConsultationState(input({ now: minutes(END, 60) })).state,
    ).toBe('closed');
    expect(
      describeConsultationState(
        input({
          booking: { ...input().booking, status: BookingStatus.COMPLETED },
          latestSessionStatus: ConsultationSessionStatus.ENDED,
        }),
      ).state,
    ).toBe('completed');
    expect(
      describeConsultationState(
        input({
          booking: { ...input().booking, status: BookingStatus.PENDING },
        }),
      ).state,
    ).toBe('unavailable');
  });
});
