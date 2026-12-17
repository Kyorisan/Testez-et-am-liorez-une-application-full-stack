describe('Sessions list', () => {
    
    it('should display every session returned by the API', () => {
        cy.login('user');

        cy.get('.item').should('have.length', 2);
        cy.get('.item').first().should('contain', 'Morning yoga').and('contain', 'A gentle session to wake up the body.');
        cy.get('.item').last().should('contain', 'Evening stretch');
    });

    it('should display the Create and Edit buttons for an admin', () => {
        cy.login('admin');

        cy.contains('button', 'Create').should('be.visible');
        cy.get('.item').first().contains('button', 'Edit').should('be.visible');
    });

    it('should hide the Create and Edit buttons for a regular user', () => {
        cy.login('user');

        cy.contains('button', 'Create').should('not.exist');
        cy.contains('button', 'Edit').should('not.exist');
        cy.get('.item').first().contains('button', 'Detail').should('be.visible');
    });
});