/// <reference types="cypress" />

/**
 * Commandes personnalisées partagées par les tests e2e.
 *
 * Le backend n'est pas lancé pendant les tests e2e : chaque appel à l'API est
 * intercepté (cy.intercept) et reçoit une réponse au format exact des DTO du back
 * (voir cypress/fixtures). On teste ainsi le front de bout en bout, de façon
 * reproductible, sans dépendre de l'état de la base MySQL.
 */

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /**
       * Se connecte via le vrai formulaire de login, avec un compte admin ou utilisateur,
       * puis attend l'arrivée sur la liste des sessions.
       */
      login(role: 'admin' | 'user'): Chainable<void>;
    }
  }
}

Cypress.Commands.add('login', (role: 'admin' | 'user') => {
  const fixture = role === 'admin' ? 'login-admin.json' : 'login-user.json';

  cy.intercept({ method: 'POST', pathname: '/api/auth/login' }, { fixture }).as('login');
  cy.intercept({ method: 'GET', pathname: '/api/session' }, { fixture: 'sessions.json' }).as('sessions');

  cy.visit('/login');
  cy.get('input[formControlName=email]').type(role === 'admin' ? 'yoga@studio.com' : 'john@doe.com');
  cy.get('input[formControlName=password]').type('test!1234');
  cy.get('button[type=submit]').click();

  cy.wait('@login');
  cy.wait('@sessions');
  cy.url().should('include', '/sessions');
});

export {};