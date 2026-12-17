describe('Account page', () => {
  it('should display the information of the logged user', () => {
    cy.intercept({ method: 'GET', pathname: '/api/user/2' }, { fixture: 'user.json' }).as('user');
    cy.login('user');

    cy.contains('span.link', 'Account').click();

    cy.wait('@user');
    cy.url().should('include', '/me');
    cy.contains('Name: John DOE').should('be.visible');
    cy.contains('Email: john@doe.com').should('be.visible');
    cy.contains('Delete my account').should('be.visible');
  });

  it('should tell an admin that they are admin', () => {
    cy.fixture('user.json').then((user) => {
      cy.intercept({ method: 'GET', pathname: '/api/user/1' }, { ...user, id: 1, email: 'yoga@studio.com', admin: true }).as('user');
    });
    cy.login('admin');

    cy.contains('span.link', 'Account').click();

    cy.wait('@user');
    cy.contains('You are admin').should('be.visible');
    cy.contains('Delete my account').should('not.exist');
  });

  it('should delete the account and log the user out', () => {
    cy.intercept({ method: 'GET', pathname: '/api/user/2' }, { fixture: 'user.json' }).as('user');
    cy.intercept({ method: 'DELETE', pathname: '/api/user/2' }, { statusCode: 200 }).as('delete');
    cy.login('user');
    cy.contains('span.link', 'Account').click();
    cy.wait('@user');

    cy.get('button[color=warn]').click();

    cy.wait('@delete');
    cy.contains('Your account has been deleted !').should('be.visible');
    cy.url().should('include', '/login');
    cy.contains('a.link', 'Login').should('be.visible');
  });
});