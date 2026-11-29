# Grad School Fee Management

Full-stack school fee management app based on the provided dashboard design.

## What It Does

- Add students with class, phone number, roll number, and fee details.
- Store student and fee data in MongoDB.
- Automatically calculate tuition, books, dress, and total balances.
- Show class list, class teachers, and students by selected class.
- Open a fee details panel for each student.
- Print the displayed bill from the browser.

## Project Structure

```text
backend/
  app/
    main.py
    database.py
    models.py
    config.py
    utils.py
  requirements.txt
  run.py

frontend/
  src/
    api.js
    main.jsx
    styles.css
  package.json
  vite.config.js
```

## Backend Setup

Create a virtual environment:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Payment writes use MongoDB transactions. Use a replica set, such as MongoDB Atlas or a local single-node replica set. For a fresh local database on Windows, run the following in a separate PowerShell terminal:

```powershell
New-Item -ItemType Directory -Force .mongo-data
mongod --dbpath .mongo-data --bind_ip 127.0.0.1 --port 27018 --replSet jsv
```

Initialize it once with the project's Python dependencies installed:

```powershell
python -c 'from pymongo import MongoClient; MongoClient("mongodb://127.0.0.1:27018/?directConnection=true").admin.command("replSetInitiate", {"_id": "jsv", "members": [{"_id": 0, "host": "127.0.0.1:27018"}]})'
```

Set these values in `backend/.env`. The example uses a separate port and data directory for a fresh database. For an existing database, use its replica-set connection string after backing it up and planning the migration.

```env
MONGODB_URI=mongodb://127.0.0.1:27018/?replicaSet=jsv
MONGODB_DB=grad_school_fees
FRONTEND_ORIGIN=http://127.0.0.1:5173
```

Run the API:

```bash
python run.py
```

API docs will be available at:

```text
http://127.0.0.1:8000/docs
```

## Frontend Setup

```bash
cd frontend
npm ci
copy .env.example .env
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

Run `npm run build` from `frontend/` or from the repository root after running `npm ci` in that same directory. Both builds use the frontend entry point and write to `frontend/dist/`.

## Payments and bills

- Deploy the frontend and API together. In this version the API applies each payment, edit, or deletion to the student's balance in the same transaction. The frontend submits a request ID so it can safely retry a recording request whose response was lost.
- New payment receipts and issued bills have identifiers tied to their MongoDB records. Opening a new bill preview issues a saved bill. Reopening it from history preserves its number, date, and fee snapshot.
- Existing receipts and balances retain their stored values. Reconcile pre-existing discrepancies before editing affected payment amounts. Older browser-only bill history remains available in the browser where it was recorded.
- The monthly collection chart totals recorded payments by payment date for the current month and the previous five months.

## Main API Endpoints

- `GET /classes`
- `POST /classes`
- `GET /students`
- `GET /students?class_name=2nd Class`
- `POST /students`
- `PATCH /students/{student_id}`
- `DELETE /students/{student_id}`
- `GET /payments`, `POST /payments`, `PATCH /payments/{payment_id}`, `DELETE /payments/{payment_id}`
- `GET /bills`, `POST /students/{student_id}/bills`
- `GET /reports/summary`

## How The Site Operates

1. The React frontend loads classes and students from the FastAPI backend.
2. The backend connects to MongoDB using `MONGODB_URI`.
3. When a student is added, the frontend sends the form data to `POST /students`.
4. FastAPI validates the data, calculates fee balances, and stores the document in MongoDB.
5. Selecting a class reloads students for that class.
6. Selecting a student opens the fee details panel with totals and balances.
