import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { SessionService } from '../../core/service/session.service';
import { buildSessionInformation, findButton, StubComponent, typeInto } from '../../testing/test-helpers';
import { LoginComponent } from './login.component';

describe('LoginComponent (integration)', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let httpMock: HttpTestingController;
  let sessionService: SessionService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter([{ path: 'sessions', component: StubComponent }]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    httpMock = TestBed.inject(HttpTestingController);
    sessionService = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  const fillAndSubmit = (email: string, password: string): void => {
    typeInto(fixture, 'input[formControlName="email"]', email);
    typeInto(fixture, 'input[formControlName="password"]', password);
    findButton(fixture, 'Submit')!.click();
  };

  it('should log the user in, store the session and redirect to /sessions', async () => {
    fillAndSubmit('yoga@studio.com', 'test!1234');

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'yoga@studio.com', password: 'test!1234' });
    req.flush(buildSessionInformation(true));
    await fixture.whenStable();

    expect(sessionService.isLogged).toBe(true);
    expect(sessionService.sessionInformation).toEqual(buildSessionInformation(true));
    expect(router.url).toBe('/sessions');
  });

  it('should display an error and stay logged out when the credentials are wrong', () => {
    fillAndSubmit('yoga@studio.com', 'wrong-password');

    httpMock
      .expectOne('/api/auth/login')
      .flush({ message: 'Bad credentials' }, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error').textContent).toContain('An error occurred');
    expect(sessionService.isLogged).toBe(false);
    expect(router.url).toBe('/');
  });

  it('should keep the Submit button disabled and send nothing when the email is missing', () => {
    typeInto(fixture, 'input[formControlName="password"]', 'test!1234');

    const submit = findButton(fixture, 'Submit')!;
    submit.click();

    expect(submit.disabled).toBe(true);
    httpMock.expectNone('/api/auth/login');
  });

  it('should keep the Submit button disabled and send nothing when the password is missing', () => {
    typeInto(fixture, 'input[formControlName="email"]', 'yoga@studio.com');

    const submit = findButton(fixture, 'Submit')!;
    submit.click();

    expect(submit.disabled).toBe(true);
    httpMock.expectNone('/api/auth/login');
  });

  it('should keep the Submit button disabled when the email format is invalid', () => {
    typeInto(fixture, 'input[formControlName="email"]', 'not-an-email');
    typeInto(fixture, 'input[formControlName="password"]', 'test!1234');

    expect(findButton(fixture, 'Submit')!.disabled).toBe(true);
  });
});
