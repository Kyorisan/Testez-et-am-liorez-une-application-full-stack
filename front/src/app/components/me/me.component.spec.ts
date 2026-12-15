import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { of } from 'rxjs';
import { User } from '../../core/models/user.interface';
import { SessionService } from '../../core/service/session.service';
import { UserService } from '../../core/service/user.service';
import { MeComponent } from './me.component';

describe('MeComponent (unit)', () => {
  let component: MeComponent;
  let fixture: ComponentFixture<MeComponent>;

  const buildUser = (admin: boolean): User => ({
    id: 1,
    email: 'john@doe.com',
    firstName: 'John',
    lastName: 'Doe',
    admin,
    password: 'password',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-02'),
  });

  const userServiceMock = {
    getById: jest.fn(() => of(buildUser(false))),
    delete: jest.fn(() => of(void 0)),
  };
  const sessionServiceMock = {
    sessionInformation: { id: 1, admin: false },
    logOut: jest.fn(),
  };
  const matSnackBarMock = { open: jest.fn() };
  const routerMock = { navigate: jest.fn() };

  const createComponent = (): void => {
    fixture = TestBed.createComponent(MeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [MeComponent],
      providers: [
        provideNoopAnimations(),
        { provide: UserService, useValue: userServiceMock },
        { provide: SessionService, useValue: sessionServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    })
      .overrideProvider(MatSnackBar, { useValue: matSnackBarMock })
      .compileComponents();
  });

  it('should create and load the logged user', () => {
    createComponent();

    expect(component).toBeTruthy();
    expect(userServiceMock.getById).toHaveBeenCalledWith('1');
    expect(component.user).toEqual(buildUser(false));
  });

  it('should display the user information', () => {
    createComponent();
    const text: string = fixture.nativeElement.textContent;

    expect(text).toContain('Name: John DOE');
    expect(text).toContain('Email: john@doe.com');
    expect(text).toContain('Delete my account');
    expect(text).not.toContain('You are admin');
  });

  it('should display "You are admin" and no delete button for an admin', () => {
    userServiceMock.getById.mockReturnValueOnce(of(buildUser(true)));
    createComponent();
    const text: string = fixture.nativeElement.textContent;

    expect(text).toContain('You are admin');
    expect(text).not.toContain('Delete my account');
  });

  it('delete() should delete the account, log the user out and go home', () => {
    createComponent();

    component.delete();

    expect(userServiceMock.delete).toHaveBeenCalledWith('1');
    expect(matSnackBarMock.open).toHaveBeenCalledWith('Your account has been deleted !', 'Close', { duration: 3000 });
    expect(sessionServiceMock.logOut).toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });

  it('back() should go to the previous page', () => {
    createComponent();
    const backSpy = jest.spyOn(window.history, 'back').mockImplementation(() => undefined);

    component.back();

    expect(backSpy).toHaveBeenCalled();
    backSpy.mockRestore();
  });
});
