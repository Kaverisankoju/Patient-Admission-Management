
import re
from datetime import date
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator

GenderType = Literal["Male", "Female", "Other"]
WardType = Literal["General Ward", "ICU", "Emergency Ward", "Private Ward"]
DepartmentType = Literal[
    "Cardiology", "Neurology", "Orthopedics",
    "Pediatrics", "General Medicine"
]
DoctorType = Literal[
    "Dr. Arun Kumar", "Dr. Priya Sharma",
    "Dr. Rahul Reddy", "Dr. Sneha Rao",
    "Dr. Anil Mehta"
]
StatusType = Literal["Admitted", "Discharged"]


class PatientCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    age: int = Field(ge=0, le=120)
    gender: GenderType
    ward: WardType
    department: DepartmentType
    doctor: DoctorType
    admission_date: date
    status: StatusType = "Admitted"

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Patient name is required.")

        if not re.fullmatch(r"[A-Za-z ]+", value):
            raise ValueError("Name must contain letters and spaces only.")

        return " ".join(value.split())

    @field_validator("admission_date")
    @classmethod
    def validate_admission_date(cls, value):
        if value > date.today():
            raise ValueError("Admission date cannot be in the future.")
        return value


class PatientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    age: int
    gender: str
    ward: str
    department: str
    doctor: str
    admission_date: date
    status: str
