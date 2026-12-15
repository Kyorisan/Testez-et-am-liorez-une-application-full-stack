import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { Session } from '../models/session.interface';
import { SessionApiService } from './session-api.service';

describe('SessionApiService (unit)', () => {
  let service: SessionApiService;
  let httpMock: HttpTestingController;

  const session: Session = {
    id: 1,
    name: 'Morning yoga',
    description: 'A relaxing session',
    date: new Date('2026-12-20'),
    teacher_id: 1,
    users: [2, 3],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SessionApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('all() should GET every session', () => {
    let result: Session[] | undefined;
    service.all().subscribe((sessions) => (result = sessions));

    const req = httpMock.expectOne('api/session');
    expect(req.request.method).toBe('GET');
    req.flush([session]);
    expect(result).toEqual([session]);
  });

  it('detail() should GET one session by id', () => {
    let result: Session | undefined;
    service.detail('1').subscribe((response) => (result = response));

    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('GET');
    req.flush(session);
    expect(result).toEqual(session);
  });

  it('delete() should DELETE one session by id', () => {
    let completed = false;
    service.delete('1').subscribe(() => (completed = true));

    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    expect(completed).toBe(true);
  });

  it('create() should POST the new session', () => {
    let result: Session | undefined;
    service.create(session).subscribe((response) => (result = response));

    const req = httpMock.expectOne('api/session');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(session);
    req.flush(session);
    expect(result).toEqual(session);
  });

  it('update() should PUT the updated session', () => {
    let result: Session | undefined;
    service.update('1', session).subscribe((response) => (result = response));

    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(session);
    req.flush(session);
    expect(result).toEqual(session);
  });

  it('participate() should POST on the participate endpoint', () => {
    let completed = false;
    service.participate('1', '2').subscribe(() => (completed = true));

    const req = httpMock.expectOne('api/session/1/participate/2');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();
    req.flush(null);
    expect(completed).toBe(true);
  });

  it('unParticipate() should DELETE on the participate endpoint', () => {
    let completed = false;
    service.unParticipate('1', '2').subscribe(() => (completed = true));

    const req = httpMock.expectOne('api/session/1/participate/2');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    expect(completed).toBe(true);
  });
});
