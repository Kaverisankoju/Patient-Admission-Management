
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import Patient
from schemas import PatientCreate, PatientResponse


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Patient Admission Management API",
    description="Backend API for managing hospital patient admissions.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Patient Admission Management API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/patients/", response_model=PatientResponse, status_code=201)
def add_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    new_patient = Patient(**patient.model_dump())
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)
    return new_patient


@app.get("/patients/", response_model=list[PatientResponse])
def get_patients(
    ward: str | None = Query(default=None),
    department: str | None = Query(default=None),
    doctor: str | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db)
):
    query = db.query(Patient)

    if ward:
        query = query.filter(Patient.ward == ward)

    if department:
        query = query.filter(Patient.department == department)

    if doctor:
        query = query.filter(Patient.doctor == doctor)

    if search:
        query = query.filter(Patient.name.ilike(f"%{search}%"))

    return query.order_by(Patient.id.desc()).all()


@app.get("/patients/{patient_id}", response_model=PatientResponse)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found.")

    return patient


@app.put("/patients/{patient_id}", response_model=PatientResponse)
def update_patient(
    patient_id: int,
    patient_data: PatientCreate,
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found.")

    updated_data = patient_data.model_dump()

    for field, value in updated_data.items():
        setattr(patient, field, value)

    db.commit()
    db.refresh(patient)
    return patient


@app.delete("/patients/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found.")

    db.delete(patient)
    db.commit()

    return {"message": "Patient deleted successfully."}


@app.patch("/patients/{patient_id}/discharge", response_model=PatientResponse)
def discharge_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found.")

    patient.status = "Discharged"
    db.commit()
    db.refresh(patient)

    return patient
