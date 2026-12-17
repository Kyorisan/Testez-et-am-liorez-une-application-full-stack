describe('Register', () => {
    beforeEach(() => {
        cy.visit('/register');
    });

    const fillForm = (): void => {
        cy.get('input[formControlName=firstName]').type('John');
        cy.get('input[formControlName=lastName]').type('Doe');
        cy.get('input[formControlName=email]').type('john@doe.com');
        cy.get('input[formControlName=password]').type('test!1234');
    };

    it('should create an account and redirect to the login page', () => {
        cy.intercept({ method: 'POST', pathname: '/api/auth/register' }, {
            statusCode: 200,
            body: { message: 'User registered successfully!' },
        }).as('register');

        fillForm();
        cy.get('button[type=submit]').click();

        cy.wait('@register').its('request.body').should('deep.equal', {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@doe.com',
            password: 'test!1234',
        });
        cy.url().should('include', '/login');
    });

    it('should display an error when the email is already used', () => {
        cy.intercept({ method: 'POST', pathname: '/api/auth/register' }, {
            statusCode: 400,
            body: { message: 'Error: Email is already taken!' },
        }).as('register');

        fillForm();
        cy.get('button[type=submit]').click();

        cy.wait('@register');
        cy.get('.error').should('contain', 'An error occurred');
        cy.url().should('include', '/register');
    });

    it('should keep the submit button disabled when a required field is missing', () => {
        cy.get('input[formControlName=firstName]').type('John');
        cy.get('input[formControlName=lastName]').type('Doe');
        cy.get('input[formControlName=email]').type('john@doe.com');

        cy.get('button[type=submit]').should('be.disabled');
    });
});