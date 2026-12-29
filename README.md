# Sokari

Prototype for recording and viewing glucose measurements. Three separate processes talk over HTTP. There is no physical device, authentication, or prediction.

## Prerequisites

- Java 21
- Node.js 22
- Python 3.11+ (standard library only)
- PostgreSQL 16+ listening on `localhost:5432`

The API expects database `sokari`, user `sokari`, password `sokari`.

## 1. PostgreSQL

Docker, when port 5432 is free:

```bash
docker compose up -d
```

If PostgreSQL is already running on port 5432, create the same role and database instead:

```bash
psql -d postgres -c "CREATE ROLE sokari WITH LOGIN PASSWORD 'sokari';"
psql -d postgres -c "CREATE DATABASE sokari OWNER sokari;"
```

## 2. Backend

```bash
cd backend
./mvnw spring-boot:run
```

API base: `http://localhost:8080`

- `POST /api/measurements`
- `GET /api/measurements`
- `GET /api/measurements/latest`

## 3. Frontend

```bash
cd frontend
npm run dev
```

Open `http://localhost:3000`. The page reads the API every 5 seconds. Override the API origin with `NEXT_PUBLIC_API_URL` if it is not `http://localhost:8080`.

## 4. Simulator

```bash
python3 simulator/simulate_glucose.py
```

Stop it with Ctrl+C. Each reading is posted as `source: SIMULATOR` with a note that it is not a real patient measurement. The default interval is 10–15 seconds.

```bash
python3 simulator/simulate_glucose.py --url http://localhost:8080/api/measurements --min-interval 10 --max-interval 15
```

## Windows (PowerShell)

- Backend: `.\mvnw.cmd spring-boot:run`
- Frontend: install dependencies once with `npm install` (or `npm.cmd install` if execution policy blocks `npm.ps1`), then run `npm.cmd run dev`
- Simulator: `python simulator\simulate_glucose.py`
