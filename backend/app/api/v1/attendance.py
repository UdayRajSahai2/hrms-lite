"""Attendance API routes."""
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.api.deps import get_db
from app.models import Employee, Attendance
from app.schemas.attendance import AttendanceCreate, AttendanceResponse, AttendanceWithEmployee

router = APIRouter()


def _get_employee(db, identifier: str):
    try:
        return db.query(Employee).filter(Employee.id == int(identifier)).first()
    except ValueError:
        pass
    return db.query(Employee).filter(Employee.employee_id == identifier).first()


@router.get("", response_model=list[AttendanceWithEmployee])
def list_attendance(
    employee_id: str | None = Query(None),
    from_date: date | None = Query(None, alias="fromDate"),
    to_date: date | None = Query(None, alias="toDate"),
    db=Depends(get_db),
):
    query = db.query(Attendance).join(Employee)
    if employee_id:
        emp = _get_employee(db, employee_id)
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
            employee_emp_id=r.employee.employee_id,
        )
        for r in records
    ]


@router.post("/{employee_id}", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
def mark_attendance(employee_id: str, data: AttendanceCreate, db=Depends(get_db)):
    emp = _get_employee(db, employee_id)
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    if db.query(Attendance).filter(
        Attendance.employee_id == emp.id,
        Attendance.date == data.date,
    ).first():
        raise HTTPException(status_code=409, detail=f"Attendance already marked for {data.date}")
    record = Attendance(employee_id=emp.id, date=data.date, status=data.status)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/summary")
def get_summary(
    employee_id: str | None = Query(None),
    from_date: date | None = Query(None, alias="fromDate"),
    to_date: date | None = Query(None, alias="toDate"),
    db=Depends(get_db),
):
    employees = db.query(Employee)
    if employee_id:
        emp = _get_employee(db, employee_id)
        if not emp:
            raise HTTPException(status_code=404, detail="Employee not found")
        employees = employees.filter(Employee.id == emp.id)
    result = []
    for emp in employees.all():
        q = db.query(Attendance).filter(Attendance.employee_id == emp.id)
        if from_date:
            q = q.filter(Attendance.date >= from_date)
        if to_date:
            q = q.filter(Attendance.date <= to_date)
        records = q.all()
        result.append({
            "employee_id": emp.employee_id,
            "full_name": emp.full_name,
            "total_records": len(records),
            "present_days": sum(1 for r in records if r.status == "Present"),
            "absent_days": sum(1 for r in records if r.status == "Absent"),
        })
    return result
