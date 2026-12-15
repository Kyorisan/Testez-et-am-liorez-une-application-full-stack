import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { Session } from '../../../../core/models/session.interface';
import { SessionService } from '../../../../core/service/session.service';
import { buildSessionInformation, findButton, SESSION, StubComponent } from '../../../../testing/test-helpers';
import { ListComponent } from './list.component';

describe('ListComponent (integration)', () => {
  let fixture: ComponentFixture<ListComponent>;
  let httpMock: HttpTestingController;
  let router: Router;

  const sessions: Session[] = [SESSION, { ...SESSION, id: 2, name: 'evening yoga', description: 'Relax' }];

  const loadList = (admin: boolean): void => {
    TestBed.inject(SessionService).logIn(buildSessionInformation(admin));
    fixture = TestBed.createComponent(ListComponent);
    fixture.detectChanges();
    httpMock.expectOne('api/session').flush(sessions);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter([
          { path: 'create', component: StubComponent },
          { path: 'detail/:id', component: StubComponent },
          { path: 'update/:id', component: StubComponent },
        ]),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => httpMock.verify());

  it('should fetch the sessions from the API and display them', () => {
    loadList(false);
    const cards: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.item');

    expect(cards.length).toBe(2);
    expect(cards[0].textContent).toContain('morning yoga');
    expect(cards[1].textContent).toContain('evening yoga');
  });

  it('should display the Create and Edit buttons when the logged user is an admin', () => {
    loadList(true);

    expect(findButton(fixture, 'Create')).toBeDefined();
    expect(findButton(fixture, 'Edit')).toBeDefined();
  });

  it('should hide the Create and Edit buttons when the logged user is not an admin', () => {
    loadList(false);

    expect(findButton(fixture, 'Create')).toBeUndefined();
    expect(findButton(fixture, 'Edit')).toBeUndefined();
    expect(findButton(fixture, 'Detail')).toBeDefined();
  });

  it('should navigate to the detail page when clicking on Detail', async () => {
    loadList(false);

    findButton(fixture, 'Detail')!.click();
    await fixture.whenStable();

    expect(router.url).toBe('/detail/1');
  });

  it('should navigate to the creation page when an admin clicks on Create', async () => {
    loadList(true);

    findButton(fixture, 'Create')!.click();
    await fixture.whenStable();

    expect(router.url).toBe('/create');
  });
});
