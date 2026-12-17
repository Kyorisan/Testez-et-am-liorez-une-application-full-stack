describe('Login', () => {
  it('should log in and display the sessions list', () => {
    cy.login('admin');

    cy.get('@login').its('request.body').should('deep.equal', {
      email: 'yoga@studio.com',
      password: 'test!1234',
    });
    cy.contains('Logout').should('be.visible');
  });

  it('should display an error with wrong credentials', () => {
    cy.intercept({ method: 'POST', pathname: '/api/auth/login' }, {
      statusCode: 401,
      body: { message: 'Bad credentials' },
    }).as('login');

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('yoga@studio.com');
    cy.get('input[formControlName=password]').type('wrong-password');
    cy.get('button[type=submit]').click();

    cy.wait('@login');
    cy.get('.error').should('contain', 'An error occurred');
    cy.url().should('include', '/login');
  });

  it('should keep the submit button disabled when the password is missing', () => {
    cy.visit('/login');
    cy.get('input[formControlName=email]').type('yoga@studio.com');

    cy.get('button[type=submit]').should('be.disabled');
  });

  it('should redirect a visitor to the login page when opening a protected page', () => {
    cy.visit('/sessions');

    cy.url().should('include', '/login');
  });
});