## Quick orientation — what this repo is

- Monorepo with a Spring Boot backend (backend/simple-backend) and a React TypeScript frontend (frontend). See top-level `README.md` for feature list.
- Key backend entry: `backend/simple-backend/src/main/java/com/fooddelivery/SimpleApplication.java` (health endpoint: `/api/health`).
- Backend config: `backend/simple-backend/src/main/resources/application.properties` (default local port `8082`, datasource and JWT keys are read from env variables such as `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`).
- Frontend entry and scripts: `frontend/package.json` — dev server uses `npm start` and proxy is set to `http://localhost:8082` (important for local development).
- Docker orchestrates a full stack via `docker-compose.yml` at repo root (MySQL, Redis, backend, frontend, nginx, etc.). Docker shifts ports/env (see notes below).

## Important conventions & gotchas for an AI code agent

- The backend Maven project lives in `backend/simple-backend` (not `backend/`). Run Maven from that folder or use the wrapper. Running `mvn` in `backend/` will fail because there's no `pom.xml` there.
- Windows developers: use the Maven wrapper `mvnw.cmd` (from PowerShell) or `mvn` if Maven is installed. Example: `.\mvnw.cmd clean package` or `mvn clean package` executed inside `backend\simple-backend`.
- Common human errors observed in logs: typos like `mvn srping-boot:run` or running `clean compile` directly in PowerShell. Always use `mvn` goals (e.g. `mvn clean compile`) or `.\mvnw.cmd spring-boot:run`.
- Local vs Docker ports: local app (application.properties) sets `server.port=8082`; Docker backend service uses env `SERVER_PORT=8080`. Frontend `proxy` points at 8082 for local dev, while the dockerized frontend is configured with build args and expects the backend at `http://backend:8080` / environment-provided `REACT_APP_API_BASE_URL`.
- Property binding: many settings are provided via env vars and the application.properties uses relaxed binding (examples: `DB_URL` -> `spring.datasource.url`, `JWT_SECRET` -> `jwt.secret`). Check `application.properties` for exact keys.

## How to build & run (recommended, reproducible steps)

Local Java backend (fast dev):

1. Open PowerShell and change directory:

   cd .\backend\simple-backend

2. Build and run with Maven wrapper (Windows):

   .\mvnw.cmd clean package
   .\mvnw.cmd spring-boot:run

   Or with installed Maven:

   mvn clean package
   mvn spring-boot:run

Notes: if you want to run the produced jar instead of `spring-boot:run`:

   java -jar target\food-delivery-simple-1.0.0.jar

Local React frontend:

1. cd .\frontend
2. npm install
3. npm start

The frontend dev server proxies API calls to the backend at `http://localhost:8082` (see `frontend/package.json` -> `proxy`). If you run backend with Docker (8080) update the frontend env or run the frontend build with the proper `REACT_APP_API_BASE_URL`.

Full stack via Docker Compose (recommended when you need MySQL/Redis/NGINX):

1. From repo root (where `docker-compose.yml` lives):

   docker compose up --build

2. Services of interest:
   - Backend container listens on port 8080 (container uses `SERVER_PORT` env). Health endpoint: http://localhost:8080/api/health
   - Frontend container serves on 3000 (or nginx on 80 if set up). MySQL on 3306.

## Files to inspect first when fixing issues

- `backend/simple-backend/pom.xml` — dependencies, Spring Boot plugin and Java version (this repo's pom targets Java 21).
- `backend/simple-backend/src/main/java/com/fooddelivery/SimpleApplication.java` — the main class, sample endpoints (search, admin/stats) and explicit CORS origin `http://localhost:3000` used for dev.
- `backend/simple-backend/src/main/resources/application.properties` — port, JDBC URL template, JWT defaults, JPA settings (`spring.jpa.hibernate.ddl-auto`), H2 console flag.
- `frontend/package.json` — dev scripts and `proxy` setting; `src/services` contains API wrappers (look there when tracing where front-end calls go).
- `docker-compose.yml` — environment overrides for Docker (note DB credentials, `SERVER_PORT`, and build args used by frontend/backend). Use this to reproduce CI-like environments locally.

## Debugging checklist for errors seen in this workspace

1. "Missing POM" or "no project to execute": verify you are in `backend/simple-backend` before running Maven.
2. "No plugin found for prefix 'srping-boot'": check for typos; the correct goal is `spring-boot:run`.
3. If backend runs locally but frontend fails to connect: check the frontend proxy (`frontend/package.json`) vs backend port (`application.properties` or your runtime env). Align ports or set `REACT_APP_API_BASE_URL` for the frontend.
4. For environment-specific problems (DB, mail, payment keys): check `application.properties` for variable names and confirm corresponding env variables are present (DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, RAZORPAY_KEY_ID, CLOUDINARY_*, etc.).

## Small examples an AI agent can perform immediately

- Fix a missing run by replacing user typo: if logs contain `srping-boot`, change to `spring-boot` and re-run `mvn spring-boot:run` in `backend/simple-backend`.
- To confirm backend is reachable: GET request to `http://localhost:8082/api/health` (local run) or `http://localhost:8080/api/health` (docker).

## When you don't have credentials / secrets

- Use H2 or local MySQL (docker-compose provides MySQL) and set env overrides in a local `.env` or set PowerShell env vars before running. Do not commit secrets.

---
If any section is unclear or you want this shortened/extended, tell me which parts to focus on (running locally, Docker, CI, or tracing a specific API). I'll iterate.  
