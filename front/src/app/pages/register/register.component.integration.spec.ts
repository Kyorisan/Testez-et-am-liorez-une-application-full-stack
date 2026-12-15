import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { findButton, StubComponent, typeInto } from '../../testing/test-helpers';
import { RegisterComponent } from './register.component';

describe('RegisterComponent (integration)', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter([{ path: 'login', component: StubComponent }]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  const fillForm = (overrides: Partial<Record<'firstName' | 'lastName' | 'email' | 'password', string>> = {}): void => {
    const values = { firstName: 'John', lastName: 'Doe', email: 'john@doe.com', password: 'password', ...overrides };
    (Object.keys(values) as (keyof typeof values)[]).forEach((field) =>
      typeInto(fixture, `input[formControlName="${field}"]`, values[field])
    );
  };

  it('should create the account and redirect to /login', async () => {
    fillForm();
    findButton(fixture, 'Submit')!.click();

    const req = httpMock.expectOne('/api/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@doe.com',
      password: 'password',
    });
    req.flush({ message: 'User registered successfully!' });
    await fixture.whenStable();

    expect(router.url).toBe('/login');
  });

  it('should display an error when the email is already used', () => {
    fillForm();
    findButton(fixture, 'Submit')!.click();

    httpMock
      .expectOne('/api/auth/register')
      .flush({ message: 'Error: Email is already taken!' }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error').textContent).toContain('An error occurred');
    expect(router.url).toBe('/');
  });

  it.each(['firstName', 'lastName', 'email', 'password'] as const)(
    'should keep Submit disabled and send nothing when "%s" is missing',
    (field) => {
      fillForm({ [field]: '' });

      const submit = findButton(fixture, 'Submit')!;
      submit.click();

      expect(submit.disabled).toBe(true);
      httpMock.expectNone('/api/auth/register');
    }
  );
});
