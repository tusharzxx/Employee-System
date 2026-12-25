const employeeApi = "http://localhost:8080/emp";
const departmentApi = "http://localhost:8080/departments";

const form = document.getElementById("employeeForm");
const id = document.getElementById("id");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const departmentInput = document.getElementById("department");
const salaryInput = document.getElementById("salary");
const list = document.getElementById("employeeList");
const message = document.getElementById("message");

async function loadDepartments() {
    const res = await fetch(departmentApi);
    if (!res.ok) throw new Error("Could not load departments");
    const departments = await res.json();

    departmentInput.innerHTML = '<option value="">Select department</option>';
    departments.forEach(d => {
        const option = document.createElement("option");
        option.value = d.id;
        option.textContent = d.name;
        departmentInput.appendChild(option);
    });

    const departmentList = document.getElementById("departmentList");
    departmentList.innerHTML = "";
    departments.forEach(d => {
        const row = document.createElement("tr");
        [d.id, d.name].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });
        const actions = document.createElement("td");
        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.className = "edit";
        edit.onclick = () => {
            document.getElementById("departmentId").value = d.id;
            document.getElementById("departmentName").value = d.name;
            document.getElementById("departmentFormTitle").textContent = "Edit Department";
            document.getElementById("departmentSaveButton").textContent = "Update Department";
            document.getElementById("departmentCancelButton").hidden = false;
        };
        const del = document.createElement("button");
        del.textContent = "Delete";
        del.className = "delete";
        del.onclick = () => deleteDepartment(d.id);
        actions.append(edit, del);
        row.appendChild(actions);
        departmentList.appendChild(row);
    });
    document.getElementById("departmentEmptyMessage").hidden = departments.length > 0;
    return departments;
}

async function loadEmployees() {
    try {
        await loadDepartments();
        const res = await fetch(employeeApi);
        if (!res.ok) throw new Error();
        const employees = await res.json();
        list.innerHTML = "";

        employees.forEach(e => {
            const row = document.createElement("tr");
            [e.id, e.name, e.email, e.department?.name || "", e.salary].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const actions = document.createElement("td");
            const edit = document.createElement("button");
            edit.textContent = "Edit";
            edit.className = "edit";
            edit.onclick = () => {
                id.value = e.id;
                nameInput.value = e.name || "";
                emailInput.value = e.email || "";
                departmentInput.value = e.department?.id || "";
                salaryInput.value = e.salary ?? "";
                document.getElementById("formTitle").textContent = "Edit Employee";
                document.getElementById("saveButton").textContent = "Update Employee";
                document.getElementById("cancelButton").hidden = false;
            };

            const del = document.createElement("button");
            del.textContent = "Delete";
            del.className = "delete";
            del.onclick = () => deleteEmployee(e.id);
            actions.append(edit, del);
            row.appendChild(actions);
            list.appendChild(row);
        });

        document.getElementById("emptyMessage").hidden = employees.length > 0;
        message.textContent = "Employee list loaded.";
    } catch (error) {
        message.textContent = "Backend not connected or database migration not completed. Check Spring Boot and MySQL.";
    }
}

form.onsubmit = async event => {
    event.preventDefault();
    const employee = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        departmentId: Number(departmentInput.value),
        salary: Number(salaryInput.value)
    };
    if (!employee.name || !employee.email || !employee.departmentId || employee.salary < 0) {
        message.textContent = "Enter all employee details and select a department.";
        return;
    }

    try {
        const editing = Boolean(id.value);
        const res = await fetch(editing ? `${employeeApi}/${id.value}` : employeeApi, {
            method: editing ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(employee)
        });
        if (!res.ok) throw new Error(await res.text());
        message.textContent = editing ? "Employee updated." : "Employee added.";
        resetEmployeeForm();
        await loadEmployees();
    } catch (error) {
        message.textContent = error.message || "Unable to save employee.";
    }
};

async function deleteEmployee(empId) {
    if (!confirm("Delete this employee?")) return;
    try {
        const res = await fetch(`${employeeApi}/${empId}`, { method: "DELETE" });
        if (!res.ok) throw new Error();
        message.textContent = "Employee deleted.";
        resetEmployeeForm();
        await loadEmployees();
    } catch {
        message.textContent = "Unable to delete employee.";
    }
}

function resetEmployeeForm() {
    form.reset();
    id.value = "";
    document.getElementById("formTitle").textContent = "Add Employee";
    document.getElementById("saveButton").textContent = "Add Employee";
    document.getElementById("cancelButton").hidden = true;
}

document.getElementById("cancelButton").onclick = resetEmployeeForm;
document.getElementById("refreshButton").onclick = loadEmployees;

const departmentForm = document.getElementById("departmentForm");
departmentForm.onsubmit = async event => {
    event.preventDefault();
    const departmentId = document.getElementById("departmentId").value;
    const body = {
        name: document.getElementById("departmentName").value.trim()
    };
    try {
        const res = await fetch(departmentId ? `${departmentApi}/${departmentId}` : departmentApi, {
            method: departmentId ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        if (!res.ok) throw new Error(await res.text());
        document.getElementById("message").textContent = departmentId ? "Department updated." : "Department added.";
        resetDepartmentForm();
        await loadEmployees();
    } catch (error) {
        document.getElementById("message").textContent = error.message || "Unable to save department.";
    }
};

async function deleteDepartment(departmentId) {
    if (!confirm("Delete this department?")) return;
    try {
        const res = await fetch(`${departmentApi}/${departmentId}`, { method: "DELETE" });
        if (!res.ok) throw new Error(await res.text());
        document.getElementById("message").textContent = "Department deleted.";
        await loadEmployees();
    } catch (error) {
        document.getElementById("message").textContent = error.message || "Unable to delete department.";
    }
}

function resetDepartmentForm() {
    departmentForm.reset();
    document.getElementById("departmentId").value = "";
    document.getElementById("departmentFormTitle").textContent = "Manage Departments";
    document.getElementById("departmentSaveButton").textContent = "Add Department";
    document.getElementById("departmentCancelButton").hidden = true;
}
document.getElementById("departmentCancelButton").onclick = resetDepartmentForm;

loadEmployees();
