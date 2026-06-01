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

Start MongoDB locally, or update `.env` with your MongoDB Atlas URL:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=grad_school_fees
FRONTEND_ORIGIN=http://localhost:5173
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
npm install
copy .env.example .env
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

## Main API Endpoints

- `GET /classes`
- `POST /classes`
- `GET /students`
- `GET /students?class_name=2nd Class`
- `POST /students`
- `PATCH /students/{student_id}`
- `DELETE /students/{student_id}`
- `GET /reports/summary`

## How The Site Operates

1. The React frontend loads classes and students from the FastAPI backend.
2. The backend connects to MongoDB using `MONGODB_URI`.
3. When a student is added, the frontend sends the form data to `POST /students`.
4. FastAPI validates the data, calculates fee balances, and stores the document in MongoDB.
5. Selecting a class reloads students for that class.
6. Selecting a student opens the fee details panel with totals and balances.
