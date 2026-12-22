# Yoga App - Front-end

Front de l'application Yoga App, généré avec [Angular CLI](https://github.com/angular/angular-cli) 19.2.

La documentation complète du projet (installation, back, tests et couverture) est dans le [README à la racine](../README.md).

## Lancer le front

```bash
npm install
npm run start
```

L'application est disponible sur http://localhost:4200. Le back doit être lancé sur le port 8080.

## Tests unitaires et d'intégration (Jest)

```bash
npm run test # lance tous les tests
npm run test:watch # mode watch
npx jest --coverage # tests + rapport de couverture
```

- Rapport de couverture : `coverage/jest/index.html`
- Rapport des tests : `coverage/jest/test-report.html`

## Tests end-to-end (Cypress)

```bash
npm run e2e # mode graphique

# ou en headless, pour le rapport de couverture complet :
npx ng run yoga:serve-coverage # terminal 1
npm run cypress:run # terminal 2
```

Générer le rapport de couverture (après les tests e2e) :

```bash
npm run e2e:coverage
```

- Rapport de couverture : `coverage/e2e/lcov-report/index.html`
