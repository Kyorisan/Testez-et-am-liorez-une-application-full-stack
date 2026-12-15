import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { of } from 'rxjs';
import { Session } from '../../../../core/models/session.interface';
import { SessionInformation } from '../../../../core/models/sessionInformation.interface';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { SessionService } from '../../../../core/service/session.service';
import { ListComponent } from './list.component';

describe('ListComponent (unit)', () => {
  let component: ListComponent;
  let fixture: ComponentFixture<ListComponent>;

  const sessions: Session[] = [
    { id: 1, name: 'Morning yoga', description: 'Wake up gently', date: new Date('2026-12-20'), teacher_id: 1, users: [] },
    { id: 2, name: 'Evening yoga', description: 'Relax after work', date: new Date('2026-12-21'), teacher_id: 2, users: [3] },
  ];

  const sessionApiServiceMock = { all: jest.fn(() => of(sessions)) };
  const sessionServiceMock: { sessionInformation: SessionInformation | undefined } = { sessionInformation: undefined };

  const buildUser = (admin: boolean): SessionInformation => ({
    token: 'jwt',
    type: 'Bearer',
    id: 1,
    username: 'yoga@studio.com',
    firstName: 'John',
    lastName: 'Doe',
    admin,
  });

  const createComponent = (admin: boolean): void => {
    sessionServiceMock.sessionInformation = buildUser(admin);
    fixture = TestBed.createComponent(ListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  const buttonLabels = (): string[] =>
    Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).map(
      (button) => button.textContent!.trim()
    );

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [ListComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: SessionApiService, useValue: sessionApiServiceMock },
        { provide: SessionService, useValue: sessionServiceMock },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent(false);
    expect(component).toBeTruthy();
  });

  it('should display the list of sessions', () => {
    createComponent(false);
    const cards: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.item');

    expect(sessionApiServiceMock.all).toHaveBeenCalled();
    expect(cards.length).toBe(2);
    expect(cards[0].textContent).toContain('Morning yoga');
    expect(cards[0].textContent).toContain('Wake up gently');
    expect(cards[1].textContent).toContain('Evening yoga');
  });

  it('should expose the logged user', () => {
    createComponent(true);
    expect(component.user).toEqual(buildUser(true));
  });

  it('should display the Create and Edit buttons for an admin', () => {
    createComponent(true);
    const labels = buttonLabels();

    expect(labels.some((label) => label.includes('Create'))).toBe(true);
    expect(labels.filter((label) => label.includes('Edit')).length).toBe(2);
    expect(labels.filter((label) => label.includes('Detail')).length).toBe(2);
  });

  it('should hide the Create and Edit buttons for a non-admin user', () => {
    createComponent(false);
    const labels = buttonLabels();

    expect(labels.some((label) => label.includes('Create'))).toBe(false);
    expect(labels.some((label) => label.includes('Edit'))).toBe(false);
    expect(labels.filter((label) => label.includes('Detail')).length).toBe(2);
  });
});
