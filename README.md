# Playwright API Automation

An enterprise-grade API test automation framework built with [Playwright](https://playwright.dev/) and TypeScript, testing the **Conduit RealWorld API** (`https://conduit-api.bondaracademy.com/api`). It provides reusable API service clients, environment/secrets management, data-driven and tagged tests, linting/formatting, multi-environment CI, Allure reporting, Docker support, and Git hooks for quality gates.

## Table of Contents

- [Project Structure](#project-structure)
- [Core Components](#core-components)
- [Environment & Secrets Management](#environment--secrets-management)
- [Running Tests](#running-tests)
- [Writing a New Test](#writing-a-new-test)
- [Test Tagging (`@smoke` / `@regression`)](#test-tagging-smoke--regression)
- [Data-Driven Testing](#data-driven-testing)
- [Schema Validation](#schema-validation)
- [Logging](#logging)
- [Linting, Formatting & Type Checking](#linting-formatting--type-checking)
- [Git Hooks (Husky)](#git-hooks-husky)
- [Reporting](#reporting)
- [Docker](#docker)
- [CI/CD](#cicd)

## Project Structure

```
Playwright-API-Automation/
├── .github/workflows/playwright.yml  # GitHub Actions: lint/typecheck + multi-env test matrix
├── .husky/                           # Git hooks (pre-commit, pre-push, commit-msg)
├── helpers/
│   └── authToken.helper.ts           # Logs in once (via AuthService) to obtain a bearer token
├── services/                         # Centralized API client layer (one service per resource)
│   ├── auth.service.ts               # POST /users/login
│   ├── articles.service.ts           # /articles CRUD
│   └── tags.service.ts               # GET /tags
├── request-objects/
│   └── POST-article.json             # Static request payload template
├── response-schemas/
│   ├── articles/                     # JSON Schemas for /articles responses
│   └── tags/                         # JSON Schemas for /tags responses
├── test-data/
│   └── articles.data.json            # Data-driven test case fixtures
├── tests/
│   ├── smoke/                        # Fast, critical-path checks (@smoke)
│   │   ├── articles.spec.ts
│   │   └── tags.spec.ts
│   └── regression/                   # Full lifecycle / data-driven checks (@regression)
│       └── articles.spec.ts
├── utils/
│   ├── custom-expect.ts              # Extends Playwright's `expect` with custom matchers
│   ├── customLogger.ts               # Collects request/response logs for diagnostics
│   ├── data-generator.ts             # Faker-based + data-file-based payload builders
│   ├── fixtures.ts                   # Custom fixtures: api, config, articlesApi, tagsApi, authToken
│   ├── requestHandler.ts             # Fluent HTTP client wrapper (GET/POST/PUT/DELETE)
│   └── schema-validator.ts           # Ajv-based JSON Schema validation (+ schema generation)
├── .env.example                      # Template for local environment variables (copy to .env)
├── .dockerignore
├── Dockerfile                        # Playwright-ready container image for tests
├── docker-compose.yml                # `tests` service for local/CI containerized runs
├── eslint.config.js                  # ESLint flat config (typescript-eslint + Prettier)
├── .prettierrc.json / .prettierignore
├── commitlint.config.js              # Conventional Commits enforcement
├── tsconfig.json
├── playwright.config.ts              # Playwright runner config (reporters, retries, parallelism)
├── test.config.ts                    # Environment-aware config (reads from process.env)
├── package.json
└── README.md
```

## Core Components

### `services/` — Centralized API client layer

Each backend resource has a dedicated service class wrapping `RequestHandler`, so tests never hardcode endpoint paths or payload shapes:

- **`AuthService.login(email, password)`** — authenticates and returns the raw login response.
- **`ArticlesService`** — `getArticles(params)`, `createArticle(payload)`, `updateArticle(slug, payload)`, `deleteArticle(slug)`.
- **`TagsService.getTags()`**.

These are exposed to tests as fixtures (`articlesApi`, `tagsApi`) via `utils/fixtures.ts`, so a test only ever talks to a service, never to `RequestHandler` or raw URLs directly.

### `utils/fixtures.ts`

Custom Playwright fixtures used by every test instead of the base `test`:

- **`authToken`** (worker-scoped): logs in once per worker via `helpers/authToken.helper.ts`.
- **`api`** (test-scoped): a `RequestHandler` pre-wired with base URL, logger, and auth token.
- **`articlesApi` / `tagsApi`**: resource-specific service objects built on top of `api`.
- **`config`**: exposes environment config (`test.config.ts`) to tests.

### `utils/requestHandler.ts`

A fluent/chainable wrapper around `APIRequestContext` supporting `GET`/`POST`/`PUT`/`DELETE`, automatic `Authorization` header injection, request/response logging, and status-code assertion with descriptive failure messages.

### `utils/custom-expect.ts` / `utils/schema-validator.ts`

Extend Playwright's `expect` with `shouldEqual`, `shouldBe`, and `shouldMatchSchema(dirName, fileName, createSchemaFlag?)`, the latter validating (or, when `createSchemaFlag` is `true`, generating) JSON Schemas under `response-schemas/`.

### `utils/data-generator.ts`

- `getNewRandomArticle()` — Faker-based random article payload.
- `getArticleFromData(data)` — builds a payload from a fixed data-driven test case (see [Data-Driven Testing](#data-driven-testing)).

## Environment & Secrets Management

Credentials and base URLs are **no longer hardcoded**. `test.config.ts` loads configuration via [`dotenv`](https://github.com/motdotla/dotenv) + `process.env`, keyed by `TEST_ENV` (`DEV` | `SIT` | `PROD`, default `DEV`).

**Local development:**

```powershell
Copy-Item .env.example .env
# then fill in DEV_EMAIL / DEV_PASSWORD / SIT_* / PROD_* as needed
```

`.env` is gitignored and must never be committed; `.env.example` documents the required variable names.

**CI:** GitHub Actions supplies the same variable names (`DEV_BASE_URL`, `DEV_EMAIL`, `DEV_PASSWORD`, `SIT_*`, `PROD_*`) as encrypted secrets per GitHub Environment (`DEV`/`SIT`/`PROD` — create these under **Settings → Environments** and add the secrets there). No credentials ever live in source control.

## Running Tests

```powershell
npm install
npx playwright install --with-deps chromium

npm test                 # run everything against DEV (default)
npm run test:dev         # explicit DEV environment
npm run test:sit         # SIT environment
npm run test:prod        # PROD environment
npm run test:smoke       # only @smoke-tagged tests
npm run test:regression  # only @regression-tagged tests
npm run report           # open the Playwright HTML report
```

## Writing a New Test

```ts
import { test } from "../../utils/fixtures";
import { expect } from "../../utils/custom-expect";

test.describe("Tags API", () => {
  test("GET /tags returns the expected tag list", { tag: "@smoke" }, async ({ tagsApi }) => {
    const res = await tagsApi.getTags();
    await expect(res).shouldMatchSchema("tags", "GET_Tags");
    expect(res.tags[0]).shouldBe("Test");
  });
});
```

Use the relevant service fixture (`articlesApi`, `tagsApi`, or add a new service under `services/` for new resources) rather than calling `api`/`RequestHandler` directly from a test.

## Test Tagging (`@smoke` / `@regression`)

Tests use Playwright's built-in [tag annotation](https://playwright.dev/docs/test-annotations#tag-tests), e.g. `test("...", { tag: "@smoke" }, async (...) => {...})`. Run a subset with `--grep`:

```powershell
npx playwright test --grep "@smoke"
```

Place fast, critical-path checks under `tests/smoke/` and tag them `@smoke`; place full-lifecycle/data-driven checks under `tests/regression/` and tag them `@regression`.

## Data-Driven Testing

`test-data/articles.data.json` holds reusable test case fixtures (e.g. `validArticles`). `tests/regression/articles.spec.ts` iterates over this dataset with a `for` loop to generate one test per data row, using `getArticleFromData()` to build the request payload. Add new rows to the JSON file (or new JSON files under `test-data/`) instead of hardcoding payloads in spec files.

## Schema Validation

1. Ensure the expected schema exists at `response-schemas/<resource>/<Name>-Schemas.json`.
2. Call `await expect(res).shouldMatchSchema("<resource>", "<Name>")` in a test.
3. Pass `true` as a third argument to (re)generate the schema from a live response instead of validating against it.

## Logging

Each `api` fixture instance has its own `CustomLogger`. Request/response details are collected per test and surfaced automatically in custom matcher and `RequestHandler` assertion failure messages.

## Linting, Formatting & Type Checking

```powershell
npm run lint          # ESLint (typescript-eslint recommended rules + eslint-config-prettier)
npm run lint:fix       # ESLint with autofix
npm run format         # Prettier --write
npm run format:check   # Prettier --check (used in CI)
npm run typecheck      # tsc --noEmit
```

Configuration lives in `eslint.config.js` (flat config), `.prettierrc.json`, `.prettierignore`, and `tsconfig.json`.

## Git Hooks (Husky)

Installed automatically via the `prepare` script on `npm install`. Hooks live in `.husky/`:

- **`pre-commit`** — runs `lint-staged` (ESLint `--fix` + Prettier on staged files) and `npm run typecheck`.
- **`pre-push`** — runs `npm run test:smoke` so broken critical-path tests never reach the remote.
- **`commit-msg`** — runs `commitlint` against [Conventional Commits](https://www.conventionalcommits.org/) rules (`commitlint.config.js`).

## Reporting

Two reporters run on every `playwright test` invocation (configured in `playwright.config.ts`): Playwright's built-in `html`/`list` reporters and `allure-playwright`.

```powershell
npm run allure:generate   # builds ./allure-report from ./allure-results
npm run allure:open       # serves the generated Allure report locally
```

## Docker

Run the full suite in a container without installing Node/Playwright locally:

```powershell
npm run docker:build   # docker build -t playwright-api-automation .
npm run docker:test    # docker compose run --rm tests
```

`docker-compose.yml`'s `tests` service loads `.env` and mounts `playwright-report/`, `test-results/`, and `allure-results/` back to the host so reports are accessible after the container exits.

## CI/CD

`.github/workflows/playwright.yml` runs on push/PR to `main`/`master`:

1. **`lint-and-typecheck`** job — installs dependencies, runs `npm run lint` and `npm run typecheck`.
2. **`test`** job (matrix: `DEV`, `SIT`, `PROD`) — installs Chromium, runs `npx playwright test` against each environment using that environment's GitHub Actions secrets, generates an Allure report, and uploads both the Playwright HTML report and Allure report as build artifacts per environment.

> **Setup required:** create `DEV`, `SIT`, and `PROD` [GitHub Environments](https://docs.github.com/en/actions/deployment/targeting-different-environments/using-environments-for-deployment) under **Settings → Environments**, each with `*_BASE_URL`, `*_EMAIL`, and `*_PASSWORD` secrets (see `.env.example` for the full variable list).
