"""Employees API routes."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError

from app.api.deps import get_db
from app.models import Employee
from app.schemas.employee import EmployeeCreate, EmployeeResponse

router = APIRouter()


@router.get("", response_model=list[EmployeeResponse])
def list_employees(db=Depends(get_db)):
    return db.query(Employee).order_by(Employee.id).all()


@router.post("", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_employee(employee: EmployeeCreate, db=Depends(get_db)):
    db_emp = Employee(
        employee_id=employee.employee_id,
        full_name=employee.full_name,
        email=employee.email,
        department=employee.department,
    )
    try:
        db.add(db_emp)
        db.commit()
        db.refresh(db_emp)
        return db_emp
    except IntegrityError as e:
        db.rollback()
        err = str(getattr(e, "orig", e)).lower()
        if "employee_id" in err or "employees.employee_id" in err:
            raise HTTPException(409, f"Employee ID '{employee.employee_id}' already exists")
        if "email" in err or "employees.email" in err:
            raise HTTPException(409, f"Email '{employee.email}' already registered")
        raise HTTPException(409, "Duplicate employee record")


@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(employee_id: str, db=Depends(get_db)):
    emp = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if not emp:
        raise HTTPException(404, "Employee not found")
    return emp


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: str, db=Depends(get_db)):
    emp = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if not emp:
        raise HTTPException(404, "Employee not found")
    db.delete(emp)
    db.commit()
    return None
