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
import { DetailComponent } from './detail.component';

describe('DetailComponent (unit)', () => {
  let component: DetailComponent;
  let fixture: ComponentFixture<DetailComponent>;

  const session: Session = {
    id: 1,
    name: 'morning yoga',
    description: 'Wake up gently',
    date: new Date('2026-12-20'),
    teacher_id: 2,
    users: [5, 6],
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-02'),
  };

  const teacher: Teacher = {
    id: 2,
    firstName: 'Margot',
    lastName: 'Delahaye',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
  };

  const sessionApiServiceMock = {
    detail: jest.fn(() => of(session)),
    delete: jest.fn(() => of(void 0)),
    participate: jest.fn(() => of(void 0)),
    unParticipate: jest.fn(() => of(void 0)),
  };
  const teacherServiceMock = { detail: jest.fn(() => of(teacher)) };
  const matSnackBarMock = { open: jest.fn() };
  const routerMock = { navigate: jest.fn() };
  const sessionServiceMock: { sessionInformation: SessionInformation | undefined } = { sessionInformation: undefined };

  const createComponent = (admin: boolean, userId = 1): void => {
    sessionServiceMock.sessionInformation = {
      token: 'jwt',
      type: 'Bearer',
      id: userId,
      username: 'user@test.com',
      firstName: 'John',
      lastName: 'Doe',
      admin,
    };
    fixture = TestBed.createComponent(DetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  const findButton = (label: string): HTMLButtonElement | undefined =>
    Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).find((button) =>
      button.textContent!.includes(label)
    );

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [DetailComponent],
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

  it('should create and read the session id and user from the context', () => {
    createComponent(false);

    expect(component).toBeTruthy();
    expect(component.sessionId).toBe('1');
    expect(component.userId).toBe('1');
    expect(component.isAdmin).toBe(false);
  });

  it('should fetch and display the session information and its teacher', () => {
    createComponent(false);
    const text: string = fixture.nativeElement.textContent;

    expect(sessionApiServiceMock.detail).toHaveBeenCalledWith('1');
    expect(teacherServiceMock.detail).toHaveBeenCalledWith('2');
    expect(component.session).toEqual(session);
    expect(component.teacher).toEqual(teacher);
    expect(text).toContain('Morning Yoga');
    expect(text).toContain('Margot DELAHAYE');
    expect(text).toContain('2 attendees');
    expect(text).toContain('Wake up gently');
  });

  it('should display the Delete button for an admin', () => {
    createComponent(true);

    expect(findButton('Delete')).toBeDefined();
    expect(findButton('Participate')).toBeUndefined();
  });

  it('should display the Participate button for a user who does not participate', () => {
    createComponent(false, 1);

    expect(component.isParticipate).toBe(false);
    expect(findButton('Delete')).toBeUndefined();
    expect(findButton('Participate')).toBeDefined();
  });

  it('should display the "Do not participate" button for a user who already participates', () => {
    createComponent(false, 5);

    expect(component.isParticipate).toBe(true);
    expect(findButton('Do not participate')).toBeDefined();
  });

  it('delete() should delete the session, notify the user and go back to the list', () => {
    createComponent(true);

    findButton('Delete')!.click();

    expect(sessionApiServiceMock.delete).toHaveBeenCalledWith('1');
    expect(matSnackBarMock.open).toHaveBeenCalledWith('Session deleted !', 'Close', { duration: 3000 });
    expect(routerMock.navigate).toHaveBeenCalledWith(['sessions']);
  });

  it('participate() should register the user then refresh the session', () => {
    createComponent(false, 1);
    sessionApiServiceMock.detail.mockClear();

    component.participate();

    expect(sessionApiServiceMock.participate).toHaveBeenCalledWith('1', '1');
    expect(sessionApiServiceMock.detail).toHaveBeenCalledTimes(1);
  });

  it('unParticipate() should unregister the user then refresh the session', () => {
    createComponent(false, 5);
    sessionApiServiceMock.detail.mockClear();

    component.unParticipate();

    expect(sessionApiServiceMock.unParticipate).toHaveBeenCalledWith('1', '5');
    expect(sessionApiServiceMock.detail).toHaveBeenCalledTimes(1);
  });

  it('back() should go to the previous page', () => {
    createComponent(false);
    const backSpy = jest.spyOn(window.history, 'back').mockImplementation(() => undefined);

    component.back();

    expect(backSpy).toHaveBeenCalled();
    backSpy.mockRestore();
  });
});

