import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
import { AppComponent } from './app.component';
import { SessionService } from './core/service/session.service';

describe('AppComponent (unit)', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;
  let router: Router;
  const isLogged$ = new BehaviorSubject<boolean>(false);
  const sessionServiceMock = {
    $isLogged: jest.fn(() => isLogged$.asObservable()),
    logOut: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    isLogged$.next(false);

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: SessionService, useValue: sessionServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should show Login and Register links when the user is logged out', () => {
    const text: string = fixture.nativeElement.textContent;

    expect(text).toContain('Login');
    expect(text).toContain('Register');
    expect(text).not.toContain('Logout');
  });

  it('should show Sessions, Account and Logout links when the user is logged in', () => {
    isLogged$.next(true);
    fixture.detectChanges();
    const text: string = fixture.nativeElement.textContent;

    expect(text).toContain('Sessions');
    expect(text).toContain('Account');
    expect(text).toContain('Logout');
    expect(text).not.toContain('Register');
  });

  it('logout() should log the user out and go back to the home page', () => {
    component.logout();

    expect(sessionServiceMock.logOut).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['']);
  });
});
