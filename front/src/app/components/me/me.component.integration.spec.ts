import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SessionService } from '../../core/service/session.service';
import { buildSessionInformation, buildUser, findButton } from '../../testing/test-helpers';
import { MeComponent } from './me.component';

describe('MeComponent (integration)', () => {
  let fixture: ComponentFixture<MeComponent>;
  let httpMock: HttpTestingController;
  let sessionService: SessionService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideNoopAnimations(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    sessionService = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
  });

  afterEach(() => httpMock.verify());

  const openAccount = (admin: boolean): void => {
    sessionService.logIn(buildSessionInformation(admin));
    fixture = TestBed.createComponent(MeComponent);
    fixture.detectChanges();
    const req = httpMock.expectOne('api/user/1');
    expect(req.request.method).toBe('GET');
    req.flush(buildUser(admin));
    fixture.detectChanges();
  };

  it('should fetch and display the logged user information', () => {
    openAccount(false);
    const text: string = fixture.nativeElement.textContent;

    expect(text).toContain('Name: John DOE');
    expect(text).toContain('Email: john@doe.com');
    expect(text).toContain('January 1, 2026');
  });

  it('should tell an admin that they are admin', () => {
    openAccount(true);

    expect(fixture.nativeElement.textContent).toContain('You are admin');
  });

  it('should offer a non-admin user to delete their account', () => {
    openAccount(false);

    expect(fixture.nativeElement.textContent).toContain('Delete my account');
  });

  it('should delete the account, log the user out and redirect to the home page', async () => {
    openAccount(false);
    const snackBarSpy = jest.spyOn(fixture.debugElement.injector.get(MatSnackBar), 'open');

    findButton(fixture, 'Detail')!.click();
    const req = httpMock.expectOne('api/user/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    await fixture.whenStable();

    expect(sessionService.isLogged).toBe(false);
    expect(sessionService.sessionInformation).toBeUndefined();
    expect(router.url).toBe('/');
    expect(snackBarSpy).toHaveBeenCalledWith('Your account has been deleted !', 'Close', { duration: 3000 });
  });
});
