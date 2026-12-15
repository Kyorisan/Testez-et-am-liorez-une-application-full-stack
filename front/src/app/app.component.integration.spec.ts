import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { AppComponent } from './app.component';
import { SessionService } from './core/service/session.service';
import { buildSessionInformation, StubComponent } from './testing/test-helpers';

describe('AppComponent (integration)', () => {
  let fixture: ComponentFixture<AppComponent>;
  let sessionService: SessionService;
  let router: Router;

  const link = (label: string): HTMLElement | undefined =>
    Array.from(fixture.nativeElement.querySelectorAll('.link') as NodeListOf<HTMLElement>).find(
      (element) => element.textContent!.trim() === label
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter([
          { path: '', component: StubComponent },
          { path: 'login', component: StubComponent },
          { path: 'register', component: StubComponent },
          { path: 'sessions', component: StubComponent },
          { path: 'me', component: StubComponent },
        ]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    sessionService = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('should update the navigation bar when the user logs in', () => {
    expect(link('Login')).toBeDefined();

    sessionService.logIn(buildSessionInformation(false));
    fixture.detectChanges();

    expect(link('Login')).toBeUndefined();
    expect(link('Sessions')).toBeDefined();
    expect(link('Account')).toBeDefined();
    expect(link('Logout')).toBeDefined();
  });

  it('should log the user out and show the Login link again when clicking Logout', async () => {
    sessionService.logIn(buildSessionInformation(false));
    fixture.detectChanges();

    link('Logout')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(sessionService.isLogged).toBe(false);
    expect(router.url).toBe('/');
    expect(link('Login')).toBeDefined();
    expect(link('Logout')).toBeUndefined();
  });

  it('should navigate to the account page when clicking Account', async () => {
    sessionService.logIn(buildSessionInformation(false));
    fixture.detectChanges();

    link('Account')!.click();
    await fixture.whenStable();

    expect(router.url).toBe('/me');
  });

  it('should navigate to the register page when clicking Register', async () => {
    link('Register')!.click();
    await fixture.whenStable();

    expect(router.url).toBe('/register');
  });
});