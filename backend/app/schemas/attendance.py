"""Attendance schemas."""
from datetime import date
from pydantic import BaseModel, field_validator


class AttendanceBase(BaseModel):
    date: date
    status: str

    @field_validator("status")
    @classmethod
    def status_valid(cls, v):
        v = v.strip()
        if v.lower() not in ("present", "absent"):
            raise ValueError("Status must be Present or Absent")
        return v.capitalize()


class AttendanceCreate(AttendanceBase):
    pass


class AttendanceResponse(AttendanceBase):
    id: int
    employee_id: int

    class Config:
        from_attributes = True


class AttendanceWithEmployee(AttendanceResponse):
    employee_name: str
    employee_emp_id: str
