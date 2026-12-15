import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../core/service/auth.service';
import { RegisterComponent } from './register.component';

describe('RegisterComponent (unit)', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  const authServiceMock = { register: jest.fn() };
  const routerMock = { navigate: jest.fn() };

  const validForm = {
    email: 'john@doe.com',
    firstName: 'John',
    lastName: 'Doe',
    password: 'password',
  };

  const submitButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('button[type="submit"]');

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideNoopAnimations(),
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an invalid form and a disabled submit button when the fields are empty', () => {
    expect(component.form.invalid).toBe(true);
    expect(submitButton().disabled).toBe(true);
  });

  it.each(['email', 'firstName', 'lastName', 'password'] as const)(
    'should keep the form invalid when "%s" is missing',
    (field) => {
      component.form.setValue({ ...validForm, [field]: '' });
      fixture.detectChanges();

      expect(component.form.controls[field].hasError('required')).toBe(true);
      expect(component.form.invalid).toBe(true);
      expect(submitButton().disabled).toBe(true);
    }
  );

  it('should enable the submit button when every field is filled', () => {
    component.form.setValue(validForm);
    fixture.detectChanges();

    expect(component.form.valid).toBe(true);
    expect(submitButton().disabled).toBe(false);
  });

  it('should register the account and navigate to /login on success', () => {
    authServiceMock.register.mockReturnValue(of(void 0));
    component.form.setValue(validForm);

    component.submit();

    expect(authServiceMock.register).toHaveBeenCalledWith(validForm);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
    expect(component.onError).toBe(false);
  });

  it('should display an error message when the registration fails', () => {
    authServiceMock.register.mockReturnValue(throwError(() => new Error('Email already taken')));
    component.form.setValue(validForm);

    component.submit();
    fixture.detectChanges();

    expect(component.onError).toBe(true);
    expect(routerMock.navigate).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.error').textContent).toContain('An error occurred');
  });
});
