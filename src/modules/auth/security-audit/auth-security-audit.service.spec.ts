import { Logger } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

import { requestCorrelationMiddleware } from '../../../common/utils/request-correlation';

import { AuthSecurityAuditService } from './auth-security-audit.service';
import { AuthSecurityEvent } from './auth-security-event.entity';
import {
  AuthSecurityEventOutcome,
  AuthSecurityEventType,
  AuthSecurityRequestSource,
} from './auth-security-event.enum';

import type { NextFunction, Request, Response } from 'express';

describe('AuthSecurityAuditService', () => {
  const manager = {
    queryRunner: { isTransactionActive: true },
    insert: jest.fn(),
  } as unknown as EntityManager;
  const dataSource = {
    transaction: jest.fn(
      async (callback: (manager: EntityManager) => unknown) =>
        callback(manager),
    ),
  } as unknown as DataSource;
  const service = new AuthSecurityAuditService(dataSource);
  const event = {
    event_type: AuthSecurityEventType.SIGN_IN,
    outcome: AuthSecurityEventOutcome.DENIED,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('stores only allowlisted fields, never caller-supplied credential metadata', async () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    await service.recordInTransaction(manager, {
      ...event,
      actor_user_id: id,
      subject_user_id: null,
      session_id: id,
      request_source: AuthSecurityRequestSource.MOBILE,
      password: 'DO-NOT-STORE',
      token: 'secret',
      email: 'private@example.test',
    } as typeof event & {
      actor_user_id: string;
      subject_user_id: null;
      session_id: string;
      request_source: AuthSecurityRequestSource;
      password: string;
      token: string;
      email: string;
    });
    expect(manager.insert).toHaveBeenCalledWith(AuthSecurityEvent, {
      event_type: AuthSecurityEventType.SIGN_IN,
      outcome: AuthSecurityEventOutcome.DENIED,
      request_source: AuthSecurityRequestSource.MOBILE,
      actor_user_id: id,
      subject_user_id: null,
      session_id: id,
    });
    const persisted = JSON.stringify((manager.insert as jest.Mock).mock.calls);
    expect(persisted).not.toContain('DO-NOT-STORE');
    expect(persisted).not.toContain('private@example.test');
    expect(persisted).not.toContain('secret');
  });

  it('rejects nontransactional writes instead of silently recording outside a business transaction', async () => {
    const noTransaction = {
      queryRunner: { isTransactionActive: false },
      insert: jest.fn(),
    } as unknown as EntityManager;
    await expect(
      service.recordInTransaction(noTransaction, event),
    ).rejects.toThrow('active transaction');
    expect(noTransaction.insert).not.toHaveBeenCalled();
  });

  it('makes audit persistence errors visible to the enclosing transaction', async () => {
    (manager.insert as jest.Mock).mockRejectedValueOnce(
      new Error('database unavailable'),
    );
    await expect(service.recordInTransaction(manager, event)).rejects.toThrow(
      'database unavailable',
    );
  });

  it('writes standalone attempts in an explicit database transaction', async () => {
    await service.recordAttempt(event);
    expect(dataSource.transaction).toHaveBeenCalledTimes(1);
    expect(manager.insert).toHaveBeenCalledTimes(1);
  });

  it('logs a safe pointer linking an inserted audit ID to the server request ID', async () => {
    const eventId = '550e8400-e29b-41d4-a716-446655440001';
    (manager.insert as jest.Mock).mockResolvedValueOnce({
      identifiers: [{ id: eventId }],
    });
    const log = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const response = { setHeader: jest.fn() } as unknown as Response;
    const request = {
      headers: { ['x-request-id']: 'caller-controlled' },
    } as unknown as Request;
    let pending: Promise<void> | undefined;
    requestCorrelationMiddleware(request, response, (() => {
      pending = service.recordInTransaction(manager, event);
    }) as NextFunction);
    await pending;

    const requestId = (response.setHeader as jest.Mock).mock
      .calls[0][1] as string;
    expect(requestId).not.toBe('caller-controlled');
    expect(JSON.stringify(log.mock.calls)).toContain(eventId);
    expect(JSON.stringify(log.mock.calls)).toContain(requestId);
    log.mockRestore();
  });

  it('propagates failure instead of silently dropping standalone events', async () => {
    (manager.insert as jest.Mock).mockRejectedValueOnce(
      new Error('database unavailable'),
    );
    await expect(service.recordAttempt(event)).rejects.toThrow(
      'database unavailable',
    );
  });

  it.each([
    { ...event, event_type: 'password' },
    { ...event, outcome: 'unknown' },
    { ...event, request_source: 'password=secret' },
    { ...event, actor_user_id: 'user@example.test' },
    { ...event, subject_user_id: 'token' },
    { ...event, session_id: 'not-a-uuid' },
  ])('rejects unauthorized security audit values %#', async (input) => {
    await expect(
      service.recordInTransaction(manager, input as typeof event),
    ).rejects.toThrow();
    expect(manager.insert).not.toHaveBeenCalled();
  });
});
