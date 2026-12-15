import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { of } from 'rxjs';
import { Session } from '../../../../core/models/session.interface';
import { SessionInformation } from '../../../../core/models/sessionInformation.interface';
import { Teacher } from '../../../../core/models/teacher.interface';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { SessionService } from '../../../../core/service/session.service';
import { TeacherService } from '../../../../core/service/teacher.service';
import { FormComponent } from './form.component';

describe('FormComponent (unit)', () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;

  const existingSession: Session = {
    id: 1,
    name: 'Morning yoga',
    description: 'Wake up gently',
    date: new Date('2026-12-20T00:00:00.000Z'),
    teacher_id: 2,
    users: [],
  };

  const teachers: Teacher[] = [
    { id: 2, firstName: 'Margot', lastName: 'Delahaye', createdAt: new Date(), updatedAt: new Date() },
  ];

  const sessionApiServiceMock = {
    detail: jest.fn(() => of(existingSession)),
    create: jest.fn(() => of(existingSession)),
    update: jest.fn(() => of(existingSession)),
  };
  const teacherServiceMock = { all: jest.fn(() => of(teachers)) };
  const matSnackBarMock = { open: jest.fn() };
  const routerMock = { navigate: jest.fn(), url: '/sessions/create' };
  const sessionServiceMock: { sessionInformation: SessionInformation | undefined } = { sessionInformation: undefined };

  const createComponent = (url: string, admin = true, init = true): void => {
    routerMock.url = url;
    sessionServiceMock.sessionInformation = {
      token: 'jwt',
      type: 'Bearer',
      id: 1,
      username: 'yoga@studio.com',
      firstName: 'Admin',
      lastName: 'Admin',
      admin,
    };
    fixture = TestBed.createComponent(FormComponent);
    component = fixture.componentInstance;
    if (init) {
      fixture.detectChanges();
    }
  };

  const fillForm = (): void => {
    component.sessionForm!.setValue({
      name: 'New session',
      date: '2026-12-24',
      teacher_id: 2,
      description: 'Christmas yoga',
    });
    fixture.detectChanges();
  };

  const saveButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button[type="submit"]');

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [FormComponent],
      providers: [
        provideNoopAnimations(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } },
        { provide: SessionApiService, useValue: sessionApiServiceMock },
        { provide: TeacherService, useValue: teacherServiceMock },
        { provide: SessionService, useValue: sessionServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    })
      .overrideProvider(MatSnackBar, { useValue: matSnackBarMock })
      .compileComponents();
  });

  it('should create an empty form in creation mode', () => {
    createComponent('/sessions/create');

    expect(component).toBeTruthy();
    expect(component.onUpdate).toBe(false);
    expect(component.sessionForm!.getRawValue()).toEqual({ name: '', date: '', teacher_id: null, description: '' });
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Create session');
  });

  it('should redirect a non-admin user to the sessions list', () => {
    createComponent('/sessions/create', false);

    expect(routerMock.navigate).toHaveBeenCalledWith(['/sessions']);
  });

  it('should not redirect an admin user', () => {
    createComponent('/sessions/create', true);

    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should have an invalid form and a disabled Save button when required fields are missing', () => {
    createComponent('/sessions/create');

    expect(component.sessionForm!.invalid).toBe(true);
    expect(component.sessionForm!.controls.name.hasError('required')).toBe(true);
    expect(component.sessionForm!.controls.date.hasError('required')).toBe(true);
    expect(component.sessionForm!.controls.teacher_id.hasError('required')).toBe(true);
    expect(component.sessionForm!.controls.description.hasError('required')).toBe(true);
    expect(saveButton().disabled).toBe(true);
  });

  it('should enable the Save button once the form is complete', () => {
    createComponent('/sessions/create');
    fillForm();

    expect(component.sessionForm!.valid).toBe(true);
    expect(saveButton().disabled).toBe(false);
  });

  it('submit() should create the session, notify the user and go back to the list', () => {
    createComponent('/sessions/create');
    fillForm();

    component.submit();

    expect(sessionApiServiceMock.create).toHaveBeenCalledWith({
      name: 'New session',
      date: new Date('2026-12-24'),
      teacher_id: 2,
      description: 'Christmas yoga',
      users: [],
    });
    expect(sessionApiServiceMock.update).not.toHaveBeenCalled();
    expect(matSnackBarMock.open).toHaveBeenCalledWith('Session created !', 'Close', { duration: 3000 });
    expect(routerMock.navigate).toHaveBeenCalledWith(['sessions']);
  });

  it('should load the existing session and prefill the form in update mode', () => {
    createComponent('/sessions/update/1');

    expect(component.onUpdate).toBe(true);
    expect(sessionApiServiceMock.detail).toHaveBeenCalledWith('1');
    expect(component.sessionForm!.getRawValue()).toEqual({
      name: 'Morning yoga',
      date: '2026-12-20',
      teacher_id: 2,
      description: 'Wake up gently',
    });
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Update session');
  });

  it('submit() should update the session, notify the user and go back to the list', () => {
    createComponent('/sessions/update/1');
    component.sessionForm!.controls.name.setValue('Updated name');

    component.submit();

    expect(sessionApiServiceMock.update).toHaveBeenCalledWith('1', expect.objectContaining({ name: 'Updated name' }));
    expect(sessionApiServiceMock.create).not.toHaveBeenCalled();
    expect(matSnackBarMock.open).toHaveBeenCalledWith('Session updated !', 'Close', { duration: 3000 });
    expect(routerMock.navigate).toHaveBeenCalledWith(['sessions']);
  });

  it('submit() should do nothing while the form is not initialised', () => {
    createComponent('/sessions/create', true, false);

    component.submit();

    expect(sessionApiServiceMock.create).not.toHaveBeenCalled();
    expect(sessionApiServiceMock.update).not.toHaveBeenCalled();
  });
});

