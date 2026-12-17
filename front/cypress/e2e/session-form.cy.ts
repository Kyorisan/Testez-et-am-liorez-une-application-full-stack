describe('Session form', () => {
    beforeEach(() => {
        cy.intercept({ method: 'GET', pathname: '/api/teacher' }, { fixture: 'teachers.json' }).as('teachers');
        cy.login('admin');
    });

    describe('Creation', () => {

        beforeEach(() => {
            cy.contains('button', 'Create').click();
            cy.url().should('include', '/sessions/create');
            cy.wait('@teachers');
        });

        it('should create a session and go back to the list', () => {
            cy.intercept({ method: 'POST', pathname: '/api/session' }, (req) => {
                req.reply({ statusCode: 200, body: { id: 3, ...req.body } });
            }).as('create');

            cy.get('h1').should('contain', 'Create session');
            cy.get('input[formControlName=name]').type('Christmas yoga');
            cy.get('input[formControlName=date]').type('2026-12-24');
            cy.get('mat-select[formControlName=teacher_id]').click();
            cy.contains('mat-option', 'Margot Delahaye').click();
            cy.get('textarea[formControlName=description]').type('A festive session before the holidays.');
            cy.get('button[type=submit]').click();

            cy.wait('@create').its('request.body').should('include', {
                name: 'Christmas yoga',
                teacher_id: 1,
                description: 'A festive session before the holidays.',
            });
            cy.contains('Session created !').should('be.visible');
            cy.url().should('match', /\/sessions$/);
        });

        it('should keep the Save button disabled when a required field is missing', () => {
            cy.get('input[formControlName=name]').type('Christmas yoga');
            cy.get('input[formControlName=date]').type('2026-12-24');

            cy.get('button[type=submit]').should('be.disabled');
        });
    });

    describe('Update', () => {
        beforeEach(() => {
            cy.fixture('sessions.json').then((sessions) => {
                cy.intercept({ method: 'GET', pathname: '/api/session/1' }, sessions[0]).as('session');
            });
            cy.get('.item').first().contains('button', 'Edit').click();
            cy.wait('@session');
        });

        it('should prefill the form and update the session', () => {
            cy.intercept({ method: 'PUT', pathname: '/api/session/1' }, (req) => {
                req.reply({ statusCode: 200, body: { id: 1, ...req.body } });
            }).as('update');

            cy.url().should('include', '/sessions/update/1');
            cy.get('h1').should('contain', 'Update session');
            cy.get('input[formControlName=name]').should('have.value', 'Morning yoga');

            cy.get('input[formControlName=name]').clear().type('Morning yoga (updated)');
            cy.get('button[type=submit]').click();

            cy.wait('@update').its('request.body.name').should('equal', 'Morning yoga (updated)');
            cy.contains('Session updated !').should('be.visible');
            cy.url().should('match', /\/sessions$/);
        });

        it('should keep the Save button disabled when a required field is emptied', () => {
            cy.get('textarea[formControlName=description]').clear();
            cy.get('button[type=submit]').should('be.disabled');
        });
    });
});