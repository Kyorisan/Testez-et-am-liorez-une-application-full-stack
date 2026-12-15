import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SessionService } from '../core/service/session.service';
import { UnauthGuard } from './unauth.guard';

describe('UnauthGuard (unit)', () => {
  let guard: UnauthGuard;
  const routerMock = { navigate: jest.fn() };
  const sessionServiceMock = { isLogged: false };

  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: SessionService, useValue: sessionServiceMock },
      ],
    });
    guard = TestBed.inject(UnauthGuard);
  });

  it('should allow access when the user is not logged in', () => {
    sessionServiceMock.isLogged = false;

    expect(guard.canActivate()).toBe(true);
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should redirect and block access when the user is already logged in', () => {
    sessionServiceMock.isLogged = true;

    expect(guard.canActivate()).toBe(false);
    expect(routerMock.navigate).toHaveBeenCalledWith(['rentals']);
  });
});