# Full Stack Open - Continuous Integration - Phonebook

This project is the "Phonebook" application with its own CI/CD pipeline, created for exercises **21** and **22** of the [Full Stack Open: Continuous Integration](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-continuous-integration) course offered by the University of Helsinki. The application lets users list, search, add, update and delete contacts. The frontend is built with **React**, **Vite** and **Tailwind CSS**, the backend is an **Express** REST API with a **MongoDB** database, and linting, testing, deployment, versioning, notifications and health checks are automated with **GitHub Actions**.

## 📜 Certificate of Completion

After completing all the exercises of the course, I earned the following certificate from the University of Helsinki:

**Continuous Integration Certificate**: [View Certificate](https://courses.mooc.fi/certificates/validate/nvhcy9757zvdv6a)

## 🧰 Tech Stack

| Area     | Technology                                    |
| -------- | --------------------------------------------- |
| Frontend | React, Vite, Tailwind CSS, Axios              |
| Backend  | Node.js (22 or newer), Express                |
| Database | MongoDB                                       |
| Linting  | ESLint                                        |
| Testing  | Node.js test runner (`node:test`), Playwright |
| CI/CD    | GitHub Actions                                |
| Hosting  | Render                                        |

## 🗂️ Project Structure

The frontend is at the root of the repository and the backend is in the `server` directory:

```
full-stack-open-phonebook-ci-cd/
├── .github/
│   └── workflows/
│       ├── health.yml
│       └── pipeline.yml
├── e2e-tests/
│   └── phonebook.spec.js
├── public/
│   └── favicon.ico
├── server/
│   ├── controllers/
│   │   └── persons.js
│   ├── src/
│   │   └── mongo.js
│   ├── tests/
│   │   └── api.test.js
│   ├── eslint.config.js
│   ├── index.js
│   ├── package.json
│   ├── README.md
│   └── seed.js
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   └── personService.jsx
├── db.json
├── eslint.config.js
├── index.html
├── package.json
├── playwright.config.js
├── README.md
└── vite.config.js
```

## ✅ Pipeline Overview

The `Deployment pipeline` workflow (`pipeline.yml`) runs on every push to `main` and on pull requests to `main`.

| Job              | Depends on                                | What it does                                        |
| ---------------- | ----------------------------------------- | --------------------------------------------------- |
| `lint`           | -                                         | Lints the frontend and the backend                  |
| `build`          | -                                         | Builds the frontend and uploads `dist` as an artifact |
| `test`           | -                                         | Runs the backend tests                              |
| `e2e`            | `build`                                   | Runs Playwright tests against a MongoDB service container |
| `deploy`         | `lint`, `test`, `e2e`                     | Triggers a Render deploy hook                       |
| `notify_success` | `deploy`                                  | Sends a success message to Discord                  |
| `tag_release`    | `deploy`                                  | Creates a new patch version tag                     |
| `notify_failure` | `lint`, `build`, `test`, `e2e`, `deploy`  | Reports a failed run to Discord                     |

The `deploy`, `notify_success` and `tag_release` jobs run only after a push to `main`, and are skipped when a commit message contains `#skip`:

```yaml
if: ${{ github.event_name == 'push' && !contains(join(github.event.commits.*.message, ' '), '#skip') }}
```

## ✅ Exercises Overview

During the development of the project in the Full Stack Open course, the following tasks were performed.

### 21: Your own pipeline

- Combined the Phonebook frontend and backend from the earlier parts of the course in one new repository.
- The Express server serves both the API and the production build of the frontend.
- Added a `/health` endpoint, backend tests for the health check and request validation, and end-to-end tests for opening the front page and adding and deleting a contact.
- Built the deployment pipeline with separate jobs for linting, building, testing, deployment, tagging and notifications.
- Added a periodic health check (`health.yml`), which runs daily at 12:00 UTC or manually, with up to 3 attempts.
- Checked the pipeline with pull requests, including a normal change, a `#skip` commit and a deliberately broken health check URL.

### 22: Protect the main branch and ask for a pull request

- Protected the `main` branch, so that code cannot be merged without a review, also by administrators.
- Opened a pull request, asked `mattiluukkainen` for a code review and merged it after the review: [`Pull request`](https://github.com/realNormanik/full-stack-open-phonebook-ci-cd/pull/10)

## 📬 API Endpoints

| Method | Endpoint           | Description                  |
| ------ | ------------------ | ---------------------------- |
| GET    | `/api/persons`     | Returns all contacts         |
| GET    | `/api/persons/:id` | Returns one contact          |
| POST   | `/api/persons`     | Adds a contact               |
| PUT    | `/api/persons/:id` | Updates a contact            |
| DELETE | `/api/persons/:id` | Deletes a contact            |
| GET    | `/health`          | Health check, returns `ok`   |

## 💻 Installation and Running

You need Node.js 22 or newer and a MongoDB database (local or MongoDB Atlas).

1. Clone the repository and go to its directory:

```bash
git clone https://github.com/realNormanik/full-stack-open-phonebook-ci-cd.git
cd full-stack-open-phonebook-ci-cd
```

2. Install the dependencies of the frontend and the backend:

```bash
npm install
npm install --prefix server
```

3. Create the file `server/.env`:

```
MONGODB_URI=<your MongoDB connection string>
MONGODB_NAME=<your database name>
PORT=3003
```

4. Start the backend and the frontend in two terminals:

```bash
npm run dev --prefix server
```

```bash
npm run dev
```

The application is available at [http://localhost:5173](http://localhost:5173), and requests to `/api` are proxied to port `3003`.

### Production build

```bash
npm run build
npm start --prefix server
```

The application is then served at [http://localhost:3003](http://localhost:3003).

### Linting and tests

```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The end-to-end tests use the `phonebook_e2e` database by default. Stop any server running on port `3003` before starting them, because Playwright would reuse it together with its database.

## ⚙️ GitHub Configuration

| Name                 | Type     | Purpose                                  |
| -------------------- | -------- | ---------------------------------------- |
| `RENDER_DEPLOY_HOOK` | Secret   | URL that triggers the deployment         |
| `DISCORD_WEBHOOK`    | Secret   | Webhook for the notifications            |
| `APP_URL`            | Variable | Address of the deployed application      |

The workflow token needs **read and write permissions** (Settings → Actions → General) to push version tags.

## 🚀 Demo

You can view a working version of the project here:
👉 [`Vercel`](https://part11-phonebook.vercel.app/)

## 📌 Conclusion

This project applies the course material to my own application: automated linting and tests, deployment only after the checks pass, reviewed pull requests to a protected main branch, versioned releases, notifications and periodic health checks.