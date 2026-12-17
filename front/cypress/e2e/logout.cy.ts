describe('Logout', () => {
    it('should log the user out and go back to the login page', () => {
        cy.login('user');

        cy.contains('span.link', 'Logout').click();

        cy.url().should('include', '/login');
        cy.contains('a.link', 'Login').should('be.visible');
        cy.contains('a.link', 'Register').should('be.visible');
    });
});