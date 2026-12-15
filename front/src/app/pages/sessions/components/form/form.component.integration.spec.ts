import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SessionService } from '../../../../core/service/session.service';
import {
  buildSessionInformation,
  findButton,
  SESSION,
  StubComponent,
  TEACHER,
  typeInto,
} from '../../../../testing/test-helpers';
import { FormComponent } from './form.component';

describe('FormComponent (integration)', () => {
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
          { path: 'sessions/create', component: FormComponent },
          { path: 'sessions/update/:id', component: FormComponent },
        ]),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => httpMock.verify());

  const flushTeachers = (): void => {
    httpMock.expectOne('api/teacher').flush([TEACHER]);
    harness.detectChanges();
  };

  const open = async (url: string): Promise<FormComponent> => {
    TestBed.inject(SessionService).logIn(buildSessionInformation(true));
    harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl(url, FormComponent);
    if (url.includes('update')) {
      httpMock.expectOne('api/session/1').flush(SESSION);
      harness.detectChanges();
    }
    flushTeachers();
    return component;
  };

  const spyOnSnackBar = (): jest.Spied<MatSnackBar['open']> =>
    jest.spyOn(harness.routeDebugElement!.injector.get(MatSnackBar), 'open');

  const fillForm = (component: FormComponent): void => {
    typeInto(harness.fixture, 'input[formControlName="name"]', 'Christmas yoga');
    typeInto(harness.fixture, 'input[formControlName="date"]', '2026-12-24');
    component.sessionForm!.controls.teacher_id.setValue(TEACHER.id);
    typeInto(harness.fixture, 'textarea[formControlName="description"]', 'A festive session');
  };

  it('should create the session and go back to the sessions list', async () => {
    const component = await open('/sessions/create');
    fillForm(component);
    const snackBarSpy = spyOnSnackBar();

    findButton(harness.fixture, 'Save')!.click();
    const req = httpMock.expectOne('api/session');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      name: 'Christmas yoga',
      date: new Date('2026-12-24'),
      teacher_id: 2,
      description: 'A festive session',
      users: [],
    });
    req.flush({ ...req.request.body, id: 3 });
    await harness.fixture.whenStable();

    expect(router.url).toBe('/sessions');
    expect(snackBarSpy).toHaveBeenCalledWith('Session created !', 'Close', { duration: 3000 });
  });

  it('should keep Save disabled and send nothing when a required field is missing', async () => {
    const component = await open('/sessions/create');
    fillForm(component);
    typeInto(harness.fixture, 'input[formControlName="name"]', '');

    const save = findButton(harness.fixture, 'Save')!;
    save.click();

    expect(save.disabled).toBe(true);
    httpMock.expectNone('api/session');
  });

  it('should list the teachers returned by the API in the select', async () => {
    const component = await open('/sessions/create');

    let teachers: unknown;
    component.teachers$.subscribe((value) => (teachers = value));
    httpMock.expectOne('api/teacher').flush([TEACHER]);

    expect(teachers).toEqual([TEACHER]);
  });

  it('should prefill the form with the existing session and update it', async () => {
    const component = await open('/sessions/update/1');
    const snackBarSpy = spyOnSnackBar();

    expect(component.onUpdate).toBe(true);
    expect(harness.routeNativeElement!.querySelector('h1')!.textContent).toContain('Update session');
    expect(component.sessionForm!.controls.name.value).toBe('morning yoga');

    typeInto(harness.fixture, 'input[formControlName="name"]', 'Updated yoga');
    findButton(harness.fixture, 'Save')!.click();
    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.name).toBe('Updated yoga');
    req.flush({ ...SESSION, name: 'Updated yoga' });
    await harness.fixture.whenStable();

    expect(router.url).toBe('/sessions');
    expect(snackBarSpy).toHaveBeenCalledWith('Session updated !', 'Close', { duration: 3000 });
  });

  it('should keep Save disabled in update mode when a required field is emptied', async () => {
    await open('/sessions/update/1');

    typeInto(harness.fixture, 'textarea[formControlName="description"]', '');

    expect(findButton(harness.fixture, 'Save')!.disabled).toBe(true);
  });

  it('should send a non-admin user back to the sessions list', async () => {
    TestBed.inject(SessionService).logIn(buildSessionInformation(false));
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/sessions/create');
    await harness.fixture.whenStable();
    httpMock.match('api/teacher');

    expect(router.url).toBe('/sessions');
  });
});
