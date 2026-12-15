import { Component } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { Session } from '../core/models/session.interface';
import { SessionInformation } from '../core/models/sessionInformation.interface';
import { Teacher } from '../core/models/teacher.interface';
import { User } from '../core/models/user.interface';

@Component({ selector: 'app-stub', template: '<p>stub page</p>' })
export class StubComponent {}

export function typeInto<T>(fixture: ComponentFixture<T>, selector: string, value: string): void {
  const input: HTMLInputElement = fixture.nativeElement.querySelector(selector);
  input.value = value;
  input.dispatchEvent(new Event('input'));
  fixture.detectChanges();
}

export function findButton<T>(fixture: ComponentFixture<T>, label: string): HTMLButtonElement | undefined {
  const buttons = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>);
  return buttons.find((button) => button.textContent!.includes(label));
}

export function buildSessionInformation(admin: boolean, id = 1): SessionInformation {
  return {
    token: 'jwt-token',
    type: 'Bearer',
    id,
    username: 'yoga@studio.com',
    firstName: 'John',
    lastName: 'Doe',
    admin,
  };
}

export const SESSION: Session = {
  id: 1,
  name: 'morning yoga',
  description: 'Wake up gently',
  date: new Date('2026-12-20T00:00:00.000Z'),
  teacher_id: 2,
  users: [5],
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-02'),
};

export const TEACHER: Teacher = {
  id: 2,
  firstName: 'Margot',
  lastName: 'Delahaye',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

export function buildUser(admin: boolean): User {
  return {
    id: 1,
    email: 'john@doe.com',
    firstName: 'John',
    lastName: 'Doe',
    admin,
    password: 'password',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-02'),
  };
}