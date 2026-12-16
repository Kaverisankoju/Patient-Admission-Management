# Patient Admission Management System

A web-based application for hospital staff to manage patient admission records.

## Technology Stack

- Frontend: React.js, Vite, Axios
- Backend: Python, FastAPI
- Database: SQLite

## Features

- Add new patient records
- View all patients
- Edit patient information
- Delete patients with confirmation
- Mark patients as discharged
- Search patients by name
- Filter by ward, department and doctor
- Frontend and backend validation
- Responsive interface

## Run Locally

### Backend

1. Open the backend folder.
2. Activate the virtual environment.
3. Install dependencies:

   pip install -r requirements.txt

4. Start the backend:

   python -m uvicorn main:app --reload

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### Frontend

1. Open PatientAdmissionApp/frontend.
2. Install dependencies:

   npm install

3. Start the frontend:

   npm run dev

Frontend URL: http://localhost:5173

## Database

SQLite is used for persistent patient record storage.
