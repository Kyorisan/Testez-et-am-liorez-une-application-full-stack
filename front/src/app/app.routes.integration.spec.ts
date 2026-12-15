import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { routes } from './app.routes';
import { MeComponent } from './components/me/me.component';
import { SessionService } from './core/service/session.service';
import { customJwtInterceptorFn } from './interceptors/customJwtInterceptorFn';
import { LoginComponent } from './pages/login/login.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { RegisterComponent } from './pages/register/register.component';
import { ListComponent } from './pages/sessions/components/list/list.component';
import { buildSessionInformation } from './testing/test-helpers';

describe('Application routing (integration)', () => {
  let harness: RouterTestingHarness;
  let router: Router;
  let httpMock: HttpTestingController;
  let sessionService: SessionService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([customJwtInterceptorFn])),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter(routes),
      ],
    });

    router = TestBed.inject(Router);
    httpMock = TestBed.inject(HttpTestingController);
    sessionService = TestBed.inject(SessionService);
    harness = await RouterTestingHarness.create();
  });

  it('should redirect the empty path to the login page', async () => {
    await harness.navigateByUrl('/', LoginComponent);

    expect(router.url).toBe('/login');
  });

  it('should display the register page for a visitor', async () => {
    await harness.navigateByUrl('/register', RegisterComponent);

    expect(router.url).toBe('/register');
  });

  it('should redirect a visitor trying to reach /sessions to the login page (AuthGuard)', async () => {
    await harness.navigateByUrl('/sessions');

    expect(router.url).toBe('/login');
  });

  it('should redirect a visitor trying to reach /me to the login page (AuthGuard)', async () => {
    await harness.navigateByUrl('/me');

    expect(router.url).toBe('/login');
  });

  it('should let a logged user reach the sessions list with the JWT sent to the API', async () => {
    sessionService.logIn(buildSessionInformation(false));

    await harness.navigateByUrl('/sessions', ListComponent);
    const req = httpMock.expectOne('api/session');
    req.flush([]);

    expect(router.url).toBe('/sessions');
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-token');
  });

  it('should let a logged user reach the account page', async () => {
    sessionService.logIn(buildSessionInformation(false));

    await harness.navigateByUrl('/me', MeComponent);
    httpMock.expectOne('api/user/1').flush({});

    expect(router.url).toBe('/me');
  });

  it('should keep a logged user away from the login page (UnauthGuard)', async () => {
    sessionService.logIn(buildSessionInformation(false));

    await harness.navigateByUrl('/login');

    expect(router.url).not.toBe('/login');
  });

  it('should display the 404 page for an unknown url', async () => {
    await harness.navigateByUrl('/unknown-page', NotFoundComponent);

    expect(router.url).toBe('/404');
    expect(harness.routeNativeElement!.textContent).toContain('Page not found !');
  });
});
