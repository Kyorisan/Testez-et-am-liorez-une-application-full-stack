import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SessionService } from '../../../../core/service/session.service';
import { buildSessionInformation, findButton, SESSION, StubComponent, TEACHER } from '../../../../testing/test-helpers';
import { DetailComponent } from './detail.component';

describe('DetailComponent (integration)', () => {
  let harness: RouterTestingHarness;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter([
          { path: 'sessions', component: StubComponent },
          { path: 'sessions/detail/:id', component: DetailComponent },
        ]),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => httpMock.verify());

  const openDetail = async (admin: boolean, userId = 1): Promise<void> => {
    TestBed.inject(SessionService).logIn(buildSessionInformation(admin, userId));
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/sessions/detail/1', DetailComponent);
    flushSessionAndTeacher();
  };

  const flushSessionAndTeacher = (users: number[] = SESSION.users): void => {
    httpMock.expectOne('api/session/1').flush({ ...SESSION, users });
    httpMock.expectOne('api/teacher/2').flush(TEACHER);
    harness.detectChanges();
  };

  const text = (): string => harness.routeNativeElement!.textContent!;

  it('should display the session information and its teacher', async () => {
    await openDetail(false);

    expect(text()).toContain('Morning Yoga');
    expect(text()).toContain('Margot DELAHAYE');
    expect(text()).toContain('1 attendees');
    expect(text()).toContain('Wake up gently');
    expect(text()).toContain('December 20, 2026');
  });

  it('should display the Delete button when the logged user is an admin', async () => {
    await openDetail(true);

    expect(findButton(harness.fixture, 'Delete')).toBeDefined();
    expect(findButton(harness.fixture, 'Participate')).toBeUndefined();
  });

  it('should not display the Delete button when the logged user is not an admin', async () => {
    await openDetail(false);

    expect(findButton(harness.fixture, 'Delete')).toBeUndefined();
    expect(findButton(harness.fixture, 'Participate')).toBeDefined();
  });

  it('should delete the session and go back to the sessions list', async () => {
    await openDetail(true);
    const snackBarSpy = jest.spyOn(harness.routeDebugElement!.injector.get(MatSnackBar), 'open');

    findButton(harness.fixture, 'Delete')!.click();
    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    await harness.fixture.whenStable();

    expect(router.url).toBe('/sessions');
    expect(snackBarSpy).toHaveBeenCalledWith('Session deleted !', 'Close', { duration: 3000 });
  });

  it('should let a user participate and refresh the attendees', async () => {
    await openDetail(false, 1);

    findButton(harness.fixture, 'Participate')!.click();
    const req = httpMock.expectOne('api/session/1/participate/1');
    expect(req.request.method).toBe('POST');
    req.flush(null);
    flushSessionAndTeacher([5, 1]);

    expect(text()).toContain('2 attendees');
    expect(findButton(harness.fixture, 'Do not participate')).toBeDefined();
  });

  it('should let a participant unsubscribe and refresh the attendees', async () => {
    await openDetail(false, 5);
    expect(findButton(harness.fixture, 'Do not participate')).toBeDefined();

    findButton(harness.fixture, 'Do not participate')!.click();
    const req = httpMock.expectOne('api/session/1/participate/5');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    flushSessionAndTeacher([]);

    expect(text()).toContain('0 attendees');
    expect(findButton(harness.fixture, 'Participate')).toBeDefined();
  });
});