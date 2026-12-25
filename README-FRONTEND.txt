EMPLOYEE MANAGEMENT SYSTEM - FINAL ORM VERSION

This package contains two projects:
- EmployeeSystem-Backend-Only/Backend: Spring Boot + Spring Data JPA (Hibernate) + MySQL
- EmployeeSystem-Frontend-Only/Frontend: HTML, CSS and JavaScript

DATABASE ALREADY MIGRATED
Your existing database should be employee_management and should already contain:
- employees table with department_id foreign key
- departments table with id and name columns only

Do not run the original migration again if you have already completed it. The current Java Department entity has only id and name; no description property is used. If the old description column still exists in MySQL, it is harmless and can be removed with:
  ALTER TABLE departments DROP COLUMN description;
Run that SQL only if the column exists.

CHECK DATABASE
  USE employee_management;
  SHOW TABLES;
  DESC departments;
  SELECT e.id, e.name, e.email, d.name AS department, e.salary
  FROM employees e JOIN departments d ON e.department_id = d.id;

BACKEND SETUP
1. Start MySQL.
2. Open EmployeeSystem-Backend-Only/Backend in IntelliJ IDEA.
3. Open src/main/resources/application.properties and verify MySQL username/password.
4. Use Java 21. Run EmployeeSystemApplication.java, or on Windows run:
     mvnw.cmd spring-boot:run
5. Backend API: http://localhost:8050

FRONTEND SETUP
1. Open Command Prompt in EmployeeSystem-Frontend-Only/Frontend.
2. Run: py -m http.server 5501
3. Open: http://127.0.0.1:5501/

FEATURES
- View, add, edit and delete employees
- View, add, edit and delete departments
- Assign a department to each employee using departmentId
- Employees display their related department name
- A department cannot be deleted while employees are assigned to it
- CORS allows localhost and 127.0.0.1 on ports 5501

ORM RELATIONSHIP
Employee has @ManyToOne Department and @JoinColumn(name = "department_id").
One department can have many employees; each employee belongs to one department.

API ENDPOINTS
Employees: GET/POST /emp, GET/PUT/DELETE /emp/{id}
Departments: GET/POST /departments, PUT/DELETE /departments/{id}

Example employee JSON:
{
  "name": "New Employee",
  "email": "new.employee@gmail.com",
  "salary": 45000,
  "departmentId": 1
}

Example department JSON:
{ "name": "Finance" }
