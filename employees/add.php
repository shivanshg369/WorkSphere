<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

// Fetch departments for dropdown
$departments = $pdo->query("SELECT id, name FROM departments WHERE is_active = 1")->fetchAll();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Basic validation could be expanded
    $name = trim($_POST['name']);
    $email = trim($_POST['email']);
    $password = password_hash($_POST['password'], PASSWORD_DEFAULT);
    $role = $_POST['role'];
    
    $emp_code = trim($_POST['employee_code']);
    $dept_id = $_POST['department_id'];
    $designation = trim($_POST['designation']);
    $joining_date = $_POST['joining_date'];
    $salary = $_POST['salary'];
    
    try {
        $pdo->beginTransaction();
        
        // Insert into Users first
        $stmtUser = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
        $stmtUser->execute([$name, $email, $password, $role]);
        $user_id = $pdo->lastInsertId();
        
        // Insert into Employees
        $stmtEmp = $pdo->prepare("INSERT INTO employees (employee_code, user_id, department_id, designation, joining_date, salary) VALUES (?, ?, ?, ?, ?, ?)");
        $stmtEmp->execute([$emp_code, $user_id, $dept_id, $designation, $joining_date, $salary]);
        
        $pdo->commit();
        $_SESSION['success'] = "Employee added successfully!";
        header("Location: ../admin/employees.php");
        exit;
    } catch (PDOException $e) {
        $pdo->rollBack();
        $_SESSION['error'] = "Error adding employee: " . $e->getMessage();
    }
}

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Add Employee</h2>
    <a href="../admin/employees.php" class="btn btn-secondary">
        <i class="fas fa-arrow-left me-2"></i> Back to List
    </a>
</div>

<div class="card p-4">
    <form action="add.php" method="POST">
        <h5 class="fw-bold text-primary-custom mb-3 border-bottom pb-2">Account Information</h5>
        <div class="row mb-4">
            <div class="col-md-6 mb-3">
                <label class="form-label">Full Name <span class="text-danger">*</span></label>
                <input type="text" name="name" class="form-control" required>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label">Email Address <span class="text-danger">*</span></label>
                <input type="email" name="email" class="form-control" required>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label">Password <span class="text-danger">*</span></label>
                <input type="password" name="password" class="form-control" required>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label">Role <span class="text-danger">*</span></label>
                <select name="role" class="form-select form-control" required>
                    <option value="employee">Employee</option>
                    <option value="hr">HR Manager</option>
                    <option value="superadmin">Super Admin</option>
                </select>
            </div>
        </div>

        <h5 class="fw-bold text-primary-custom mb-3 border-bottom pb-2">Employment Details</h5>
        <div class="row mb-4">
            <div class="col-md-6 mb-3">
                <label class="form-label">Employee Code <span class="text-danger">*</span></label>
                <input type="text" name="employee_code" class="form-control" required>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label">Department <span class="text-danger">*</span></label>
                <select name="department_id" class="form-select form-control" required>
                    <option value="">Select Department...</option>
                    <?php foreach($departments as $dept): ?>
                        <option value="<?= $dept['id'] ?>"><?= htmlspecialchars($dept['name']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Designation <span class="text-danger">*</span></label>
                <input type="text" name="designation" class="form-control" required>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Joining Date <span class="text-danger">*</span></label>
                <input type="date" name="joining_date" class="form-control" required>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Basic Salary <span class="text-danger">*</span></label>
                <input type="number" step="0.01" name="salary" class="form-control" required>
            </div>
        </div>

        <div class="text-end">
            <button type="submit" class="btn btn-primary btn-lg px-5">Save Employee</button>
        </div>
    </form>
</div>

<?php include '../includes/footer.php'; ?>
