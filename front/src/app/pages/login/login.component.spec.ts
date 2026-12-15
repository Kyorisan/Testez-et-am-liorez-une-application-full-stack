import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { of, throwError } from 'rxjs';
import { SessionInformation } from '../../core/models/sessionInformation.interface';
import { AuthService } from '../../core/service/auth.service';
import { SessionService } from '../../core/service/session.service';
import { LoginComponent } from './login.component';

describe('LoginComponent (unit)', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  const authServiceMock = { login: jest.fn() };
  const sessionServiceMock = { logIn: jest.fn() };
  const routerMock = { navigate: jest.fn() };

  const sessionInformation: SessionInformation = {
    token: 'jwt',
    type: 'Bearer',
    id: 1,
    username: 'yoga@studio.com',
    firstName: 'Admin',
    lastName: 'Admin',
    admin: true,
  };

  const submitButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('button[type="submit"]');

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideNoopAnimations(),
        { provide: AuthService, useValue: authServiceMock },
        { provide: SessionService, useValue: sessionServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an invalid form and a disabled submit button when the fields are empty', () => {
    expect(component.form.invalid).toBe(true);
    expect(component.form.controls.email.hasError('required')).toBe(true);
    expect(component.form.controls.password.hasError('required')).toBe(true);
    expect(submitButton().disabled).toBe(true);
  });

  it('should keep the form invalid when the password is missing', () => {
    component.form.setValue({ email: 'yoga@studio.com', password: '' });
    fixture.detectChanges();

    expect(component.form.invalid).toBe(true);
    expect(submitButton().disabled).toBe(true);
  });

  it('should flag an email with a wrong format', () => {
    component.form.setValue({ email: 'not-an-email', password: 'test!1234' });

    expect(component.form.controls.email.hasError('email')).toBe(true);
    expect(component.form.invalid).toBe(true);
  });

  it('should enable the submit button when the form is valid', () => {
    component.form.setValue({ email: 'yoga@studio.com', password: 'test!1234' });
    fixture.detectChanges();

    expect(component.form.valid).toBe(true);
    expect(submitButton().disabled).toBe(false);
  });

  it('should log the user in and navigate to /sessions on success', () => {
    authServiceMock.login.mockReturnValue(of(sessionInformation));
    component.form.setValue({ email: 'yoga@studio.com', password: 'test!1234' });

    component.submit();

    expect(authServiceMock.login).toHaveBeenCalledWith({ email: 'yoga@studio.com', password: 'test!1234' });
    expect(sessionServiceMock.logIn).toHaveBeenCalledWith(sessionInformation);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/sessions']);
    expect(component.onError).toBe(false);
  });

  it('should display an error message when the credentials are wrong', () => {
    authServiceMock.login.mockReturnValue(throwError(() => new Error('Bad credentials')));
    component.form.setValue({ email: 'yoga@studio.com', password: 'wrong' });

    component.submit();
    fixture.detectChanges();

    expect(component.onError).toBe(true);
    expect(sessionServiceMock.logIn).not.toHaveBeenCalled();
    expect(routerMock.navigate).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.error').textContent).toContain('An error occurred');
  });
});
