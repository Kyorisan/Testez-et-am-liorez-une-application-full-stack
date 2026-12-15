import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { SessionInformation } from '../models/sessionInformation.interface';
import { SessionService } from './session.service';

describe('SessionService (unit)', () => {
  let service: SessionService;

  const sessionInformation: SessionInformation = {
    token: 'jwt',
    type: 'Bearer',
    id: 1,
    username: 'yoga@studio.com',
    firstName: 'Admin',
    lastName: 'Admin',
    admin: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SessionService);
  });

  it('should be created and logged out by default', () => {
    expect(service).toBeTruthy();
    expect(service.isLogged).toBe(false);
    expect(service.sessionInformation).toBeUndefined();
  });

  it('$isLogged() should emit false initially', () => {
    const values: boolean[] = [];
    service.$isLogged().subscribe((value) => values.push(value));

    expect(values).toEqual([false]);
  });

  it('logIn() should store the session information and emit true', () => {
    const values: boolean[] = [];
    service.$isLogged().subscribe((value) => values.push(value));

    service.logIn(sessionInformation);

    expect(service.isLogged).toBe(true);
    expect(service.sessionInformation).toEqual(sessionInformation);
    expect(values).toEqual([false, true]);
  });

  it('logOut() should clear the session information and emit false', () => {
    service.logIn(sessionInformation);
    const values: boolean[] = [];
    service.$isLogged().subscribe((value) => values.push(value));

    service.logOut();

    expect(service.isLogged).toBe(false);
    expect(service.sessionInformation).toBeUndefined();
    expect(values).toEqual([true, false]);
  });
});
