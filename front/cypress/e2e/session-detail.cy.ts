describe('Session detail', () => {

    const openFirstSession = (users: number[]): void => {
        cy.fixture('sessions.json').then((sessions) => {
            cy.intercept({ method: 'GET', pathname: '/api/session/1' }, { ...sessions[0], users }).as('session');
        });
        cy.fixture('teachers.json').then((teachers) => {
            cy.intercept({ method: 'GET', pathname: '/api/teacher/1' }, teachers[0]).as('teacher');
        });

        cy.get('.item').first().contains('button', 'Detail').click();
        cy.wait(['@session', '@teacher']);
    };

    it('should display the session information', () => {
        cy.login('user');
        openFirstSession([3, 4]);

        cy.url().should('include', '/sessions/detail/1');
        cy.get('h1').should('contain', 'Morning Yoga');
        cy.contains('Margot DELAHAYE').should('be.visible');
        cy.contains('2 attendees').should('be.visible');
        cy.contains('A gentle session to wake up the body.').should('be.visible');
    });

    it('should let an admin delete the session', () => {
        cy.login('admin');
        openFirstSession([3, 4]);
        cy.intercept({ method: 'DELETE', pathname: '/api/session/1' }, { statusCode: 200 }).as('delete');

        cy.contains('button', 'Delete').click();

        cy.wait('@delete');
        cy.contains('Session deleted !').should('be.visible');
        cy.url().should('match', /\/sessions$/);
    });

    it('should let a user participate in the session', () => {
        cy.login('user');
        openFirstSession([3, 4]);
        cy.contains('button', 'Delete').should('not.exist');

        cy.intercept({ method: 'POST', pathname: '/api/session/1/participate/2' }, { statusCode: 200 }).as('participate');
        cy.fixture('sessions.json').then((sessions) => {
            cy.intercept({ method: 'GET', pathname: '/api/session/1' }, { ...sessions[0], users: [3, 4, 2] }).as('refresh');
        });
        cy.contains('button', 'Participate').click();

        cy.wait(['@participate', '@refresh']);
        cy.contains('3 attendees').should('be.visible');
        cy.contains('button', 'Do not participate').should('be.visible');
    });

    it('should let a participant leave the session', () => {
        cy.login('user');
        openFirstSession([3, 4, 2]);

        cy.intercept({ method: 'DELETE', pathname: '/api/session/1/participate/2' }, { statusCode: 200 }).as('leave');
        cy.fixture('sessions.json').then((sessions) => {
            cy.intercept({ method: 'GET', pathname: '/api/session/1' }, { ...sessions[0], users: [3, 4] }).as('refresh');
        });
        cy.contains('button', 'Do not participate').click();

        cy.wait(['@leave', '@refresh']);
        cy.contains('2 attendees').should('be.visible');
        cy.contains('button', 'Participate').should('be.visible');
    });
});