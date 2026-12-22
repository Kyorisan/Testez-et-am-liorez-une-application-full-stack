# Yoga App - Testez et améliorez une application full-stack

Application de réservation de sessions de yoga, composée :

- d'un **front** Angular 19 (TypeScript, SCSS, Angular Material) dans [`front/`](front) ;
- d'un **back** Spring Boot 3.5 (Java, Spring Security + JWT, JPA) dans [`back/`](back), avec une base MySQL lancée par Docker Compose.

Le projet est couvert par trois familles de tests, chacune avec un seuil de couverture de **80 % minimum sur chaque indicateur** :

| Partie | Outil | Types de tests | Rapport de couverture |
| --- | --- | --- | --- |
| Front | Jest | Unitaires + intégration | `front/coverage/jest/index.html` |
| Front | Cypress | End-to-end (e2e) | `front/coverage/e2e/lcov-report/index.html` |
| Back | JUnit 5 + Mockito | Unitaires + intégration | `back/target/site/jacoco/index.html` |

---

## Sommaire

1. [Prérequis](#1-prérequis)
2. [Installation](#2-installation)
3. [Lancer l'application](#3-lancer-lapplication)
4. [Tests du front avec Jest](#4-tests-du-front-avec-jest)
5. [Tests end-to-end avec Cypress](#5-tests-end-to-end-avec-cypress)
6. [Tests du back avec JUnit et Mockito](#6-tests-du-back-avec-junit-et-mockito)
7. [Couverture de code](#7-couverture-de-code)

---

## 1. Prérequis

| Outil | Version |
| --- | --- |
| Node.js | 18.19+, 20.11+ ou 22 (versions supportées par Angular 19) |
| Angular CLI | 19 (installé localement par `npm install`) |
| Java (JDK) | 21 ou plus (compatible JDK 25) |
| Maven | 3.9.3 ou plus |
| Docker + Docker Compose | Docker Desktop doit être démarré pour lancer le back |
| Chrome (optionnel) | Pour `npm run e2e:ci`, sinon Cypress utilise Electron |

## 2. Installation

```bash
git clone https://github.com/Kyorisan/Testez-et-am-liorez-une-application-full-stack.git
cd Testez-et-am-liorez-une-application-full-stack
```

**Front** :

```bash
cd front
npm install
```

**Back** : les dépendances sont téléchargées par Maven au premier lancement. La configuration (base de données, secret JWT) est lue dans le fichier `back/.env`.

## 3. Lancer l'application

### 3.1 Le back

1. Démarrer **Docker Desktop**.
2. Lancer le back depuis le dossier `back/` :

   ```bash
   cd back
   mvn spring-boot:run
   ```

   Spring Boot démarre automatiquement le conteneur MySQL `back_mysql` décrit dans `compose.yaml`, puis l'API sur **http://localhost:8080**.

3. Au premier lancement, insérer les données de départ. Dans Docker Desktop, ouvrir le conteneur `back_mysql`, onglet **Exec**, puis :

   ```bash
   mysql -u user_test -p # mot de passe : test_password
   ```

   ```sql
   use test;
   INSERT INTO users(first_name, last_name, admin, email, password)
   VALUES ('Admin', 'Admin', true, 'yoga@studio.com', '$2a$10$.Hsa/ZjUVaHqi0tp9xieMeewrnZxrZ5pQRzddUXE/WjDu2ZThe6Iq');
   INSERT INTO teachers(first_name, last_name) VALUES ('Margot', 'DELAHAYE'), ('Hélène', 'THIERCELIN');
   ```

   Les enseignants sont nécessaires pour créer une session depuis le front.

Le détail (captures, collection Postman) est dans [`back/README.md`](back/README.md).

### 3.2 Le front

```bash
cd front
npm run start
```

L'application est disponible sur **http://localhost:4200**. Les appels `/api` sont redirigés vers le back (`proxy.conf.json`).

Compte administrateur par défaut :

- **email** : `yoga@studio.com`
- **mot de passe** : `test!1234`

## 4. Tests du front avec Jest

Les tests Jest se trouvent à côté des fichiers testés, dans `front/src/app` :

- `*.spec.ts` : **tests unitaires**. Le composant ou le service est testé seul, ses dépendances sont mockées.
- `*.integration.spec.ts` : **tests d'intégration**. Le composant tourne avec les vrais services, le vrai routeur, les guards et l'intercepteur JWT ; seul le backend HTTP est simulé avec `HttpTestingController`.

Le back n'a pas besoin d'être lancé.

```bash
cd front
npm run test # lance tous les tests
npm run test:watch # relance les tests à chaque modification
npx jest --coverage # lance les tests et génère le rapport de couverture
npx jest integration # lance uniquement les tests d'intégration
```

**Rapports générés** par `npx jest --coverage` :

- couverture : `front/coverage/jest/index.html` ;
- liste des tests et résultats : `front/coverage/jest/test-report.html`.

Le seuil de 80 % sur les statements, branches, functions et lines est défini dans `front/jest.config.js`. La commande échoue si l'un d'eux n'est pas atteint.

## 5. Tests end-to-end avec Cypress

Les tests e2e se trouvent dans `front/cypress/e2e`, un fichier par écran : inscription, connexion, déconnexion, liste des sessions, détail, formulaire de session et compte utilisateur.

L'API est simulée avec `cy.intercept` et les jeux de données de `front/cypress/fixtures`, au format exact des DTO du back. **Le back n'a pas besoin d'être lancé.**

### 5.1 Lancer les tests

**En mode graphique** (pour développer et déboguer un test) :

```bash
cd front
npm run e2e
```

Cette commande sert l'application instrumentée et ouvre Cypress. En mode graphique, la couverture est remise à zéro à chaque fichier lancé : utiliser le mode headless pour générer le rapport complet.

**En mode headless** (tous les tests d'un coup) :

```bash
# Terminal 1 : sert l'application instrumentée pour la couverture
cd front
npx ng run yoga:serve-coverage

# Terminal 2 : une fois « Compiled successfully » affiché
cd front
npm run cypress:run
```

Alternative en une seule commande, avec Chrome : `npm run e2e:ci`.

### 5.2 Générer le rapport de couverture

Après un lancement headless :

```bash
npm run e2e:coverage
```

Le rapport est disponible dans `front/coverage/e2e/lcov-report/index.html`. Le résumé s'affiche aussi dans le terminal.

La configuration (périmètre mesuré, seuil de 80 % sur chaque indicateur) est dans `front/.nycrc`.

## 6. Tests du back avec JUnit et Mockito

Les tests se trouvent dans `back/src/test/java` :

- `services/` et `security/` : **tests unitaires** avec Mockito. Les repositories et dépendances sont mockés.
- `controller/*IntegrationTest` : **tests d'intégration** en mode `@SpringBootTest` + MockMvc. L'application démarre entière (sécurité JWT, services, JPA) sur une **base H2 en mémoire**, configurée dans `back/src/test/resources/application.yml`. Chaque test est annulé en fin d'exécution (`@Transactional`).

**Docker n'est pas nécessaire pour lancer les tests.**

```bash
cd back
mvn clean test # lance tous les tests et génère le rapport de couverture
mvn clean verify # idem, puis vérifie le seuil de 80 % (échoue s'il n'est pas atteint)
```

Les commandes sont à lancer depuis le dossier `back/`, car l'application lit le fichier `.env` dans le dossier courant.

**Rapport généré** : `back/target/site/jacoco/index.html`.

La configuration JaCoCo est dans `back/pom.xml` :

- seuil de 80 % sur les **instructions, branches, lignes et méthodes** ;
- packages de type DTO exclus de la mesure, comme demandé : `controller/dto` et `payload` ;
- code généré exclu : implémentations MapStruct (`*MapperImpl`) et code Lombok (via `back/lombok.config`).

## 7. Couverture de code

Le seuil est de **80 % minimum sur chaque indicateur, pour chacune des trois parties**. Il est vérifié automatiquement :

| Partie | Indicateurs contrôlés | Où est défini le seuil | Commande qui le vérifie |
| --- | --- | --- | --- |
| Front - Jest | Statements, branches, functions, lines | `front/jest.config.js` | `npx jest --coverage` |
| Front - Cypress | Statements, branches, functions, lines | `front/.nycrc` | `npm run e2e:coverage` |
| Back - JaCoCo | Instructions, branches, lines, methods | `back/pom.xml` | `mvn clean verify` |

### Résultats

| Partie | Statements / Instructions | Branches | Functions / Methods | Lines |
| --- | --- | --- | --- | --- |
| Front - Jest | 100 % | 100 % | 100 % | 100 % |
| Front - Cypress | 97.23 % | 91.66 % | 93.25 % | 97.44 % |
| Back - JaCoCo | 96 % | 91 % | 98.8 % | 95.83 % |
