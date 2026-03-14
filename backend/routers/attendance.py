"""Attendance API endpoints."""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from datetime import date

from database import get_db
from models import Employee, Attendance
from schemas import AttendanceCreate, AttendanceResponse, AttendanceWithEmployee

router = APIRouter()


def get_employee_by_id_or_emp_id(db: Session, identifier: str):
    """Get employee by database ID or employee_id string."""
    # Try as database ID first
    try:
        emp_id = int(identifier)
        return db.query(Employee).filter(Employee.id == emp_id).first()
    except ValueError:
        pass
    return db.query(Employee).filter(Employee.employee_id == identifier).first()


@router.get("", response_model=list[AttendanceWithEmployee])
def get_attendance_records(
    employee_id: str | None = Query(None, description="Filter by employee ID"),
    from_date: date | None = Query(None, alias="fromDate"),
    to_date: date | None = Query(None, alias="toDate"),
    db: Session = Depends(get_db)
):
    """Get attendance records with optional filters."""
    query = db.query(Attendance).join(Employee)
    if employee_id:
        emp = get_employee_by_id_or_emp_id(db, employee_id)
        if not emp:
            raise HTTPException(status_code=404, detail="Employee not found")
        query = query.filter(Attendance.employee_id == emp.id)
    if from_date:
        query = query.filter(Attendance.date >= from_date)
    if to_date:
        query = query.filter(Attendance.date <= to_date)
    records = query.order_by(Attendance.date.desc()).all()
    return [
        AttendanceWithEmployee(
            id=r.id,
            employee_id=r.employee_id,
            date=r.date,
            status=r.status,
            employee_name=r.employee.full_name,
            employee_emp_id=r.employee.employee_id
        )
        for r in records
    ]


@router.post("/{employee_id}", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
def mark_attendance(
    employee_id: str,
    attendance: AttendanceCreate,
    db: Session = Depends(get_db)
):
    """Mark attendance for an employee."""
    emp = get_employee_by_id_or_emp_id(db, employee_id)
    if not emp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    existing = db.query(Attendance).filter(
        Attendance.employee_id == emp.id,
        Attendance.date == attendance.date
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Attendance already marked for {attendance.date}"
        )
    record = Attendance(
        employee_id=emp.id,
        date=attendance.date,
        status=attendance.status
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/summary")
def get_attendance_summary(
    employee_id: str | None = Query(None),
    from_date: date | None = Query(None, alias="fromDate"),
    to_date: date | None = Query(None, alias="toDate"),
    db: Session = Depends(get_db)
):
    """Get total present days per employee, optionally filtered by date range."""
    employees = db.query(Employee)
    if employee_id:
        emp = get_employee_by_id_or_emp_id(db, employee_id)
        if not emp:
            raise HTTPException(status_code=404, detail="Employee not found")
        employees = employees.filter(Employee.id == emp.id)
    employees = employees.all()
    result = []
    for emp in employees:
        q = db.query(Attendance).filter(Attendance.employee_id == emp.id)
        if from_date:
            q = q.filter(Attendance.date >= from_date)
        if to_date:
            q = q.filter(Attendance.date <= to_date)
        records = q.all()
        present_days = sum(1 for r in records if r.status == "Present")
        absent_days = sum(1 for r in records if r.status == "Absent")
        result.append({
            "employee_id": emp.employee_id,
            "full_name": emp.full_name,
            "total_records": len(records),
            "present_days": present_days,
            "absent_days": absent_days
        })
    return result
