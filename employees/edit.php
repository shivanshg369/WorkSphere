<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

if (!isset($_GET['id'])) {
    header("Location: ../admin/employees.php");
    exit;
}

$id = (int)$_GET['id'];
$departments = $pdo->query("SELECT id, name FROM departments WHERE is_active = 1")->fetchAll();

$stmt = $pdo->prepare("
    SELECT e.*, u.name as user_name, u.email, u.role, u.is_active 
    FROM employees e 
    JOIN users u ON e.user_id = u.id 
    WHERE e.id = ?
");
$stmt->execute([$id]);
$emp = $stmt->fetch();

if (!$emp) {
    header("Location: ../admin/employees.php");
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['name']);
    $role = $_POST['role'];
    $is_active = isset($_POST['is_active']) ? 1 : 0;
    
    $dept_id = $_POST['department_id'];
    $designation = trim($_POST['designation']);
    $salary = $_POST['salary'];
    $status = $_POST['status'];
    $phone = trim($_POST['phone']);
    $gender = $_POST['gender'];
    
    try {
        $pdo->beginTransaction();
        
        // Update Users
        $stmtUser = $pdo->prepare("UPDATE users SET name = ?, role = ?, is_active = ? WHERE id = ?");
        $stmtUser->execute([$name, $role, $is_active, $emp['user_id']]);
        
        // Update Employees
        $stmtEmp = $pdo->prepare("UPDATE employees SET department_id = ?, designation = ?, salary = ?, status = ?, phone = ?, gender = ? WHERE id = ?");
        $stmtEmp->execute([$dept_id, $designation, $salary, $status, $phone, $gender, $id]);
        
        $pdo->commit();
        $_SESSION['success'] = "Employee updated successfully!";
        header("Location: view.php?id=" . $id);
        exit;
    } catch (PDOException $e) {
        $pdo->rollBack();
        $_SESSION['error'] = "Error updating employee.";
    }
}

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Edit Employee</h2>
    <a href="../admin/employees.php" class="btn btn-secondary">
        <i class="fas fa-arrow-left me-2"></i> Back to List
    </a>
</div>

<div class="card p-4">
    <form action="edit.php?id=<?= $id ?>" method="POST">
        <h5 class="fw-bold text-primary-custom mb-3 border-bottom pb-2">Account Information</h5>
        <div class="row mb-4">
            <div class="col-md-4 mb-3">
                <label class="form-label">Full Name</label>
                <input type="text" name="name" class="form-control" value="<?= htmlspecialchars($emp['user_name']) ?>" required>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Email (Read Only)</label>
                <input type="email" class="form-control bg-light" value="<?= htmlspecialchars($emp['email']) ?>" readonly>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Role</label>
                <select name="role" class="form-select form-control" required>
                    <option value="employee" <?= $emp['role'] == 'employee' ? 'selected' : '' ?>>Employee</option>
                    <option value="hr" <?= $emp['role'] == 'hr' ? 'selected' : '' ?>>HR Manager</option>
                    <option value="superadmin" <?= $emp['role'] == 'superadmin' ? 'selected' : '' ?>>Super Admin</option>
                </select>
            </div>
            <div class="col-12 mb-3">
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" name="is_active" id="isActive" <?= $emp['is_active'] ? 'checked' : '' ?>>
                    <label class="form-check-label" for="isActive">Account is Active (Can Login)</label>
                </div>
            </div>
        </div>

        <h5 class="fw-bold text-primary-custom mb-3 border-bottom pb-2">Employment Details</h5>
        <div class="row mb-4">
            <div class="col-md-6 mb-3">
                <label class="form-label">Department</label>
                <select name="department_id" class="form-select form-control" required>
                    <?php foreach($departments as $dept): ?>
                        <option value="<?= $dept['id'] ?>" <?= $emp['department_id'] == $dept['id'] ? 'selected' : '' ?>><?= htmlspecialchars($dept['name']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label">Designation</label>
                <input type="text" name="designation" class="form-control" value="<?= htmlspecialchars($emp['designation']) ?>" required>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Basic Salary</label>
                <input type="number" step="0.01" name="salary" class="form-control" value="<?= $emp['salary'] ?>" required>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Status</label>
                <select name="status" class="form-select form-control" required>
                    <option value="active" <?= $emp['status'] == 'active' ? 'selected' : '' ?>>Active</option>
                    <option value="inactive" <?= $emp['status'] == 'inactive' ? 'selected' : '' ?>>Inactive</option>
                    <option value="terminated" <?= $emp['status'] == 'terminated' ? 'selected' : '' ?>>Terminated</option>
                    <option value="on-leave" <?= $emp['status'] == 'on-leave' ? 'selected' : '' ?>>On Leave</option>
                </select>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Phone</label>
                <input type="text" name="phone" class="form-control" value="<?= htmlspecialchars($emp['phone'] ?? '') ?>">
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Gender</label>
                <select name="gender" class="form-select form-control">
                    <option value="">Select...</option>
                    <option value="male" <?= $emp['gender'] == 'male' ? 'selected' : '' ?>>Male</option>
                    <option value="female" <?= $emp['gender'] == 'female' ? 'selected' : '' ?>>Female</option>
                    <option value="other" <?= $emp['gender'] == 'other' ? 'selected' : '' ?>>Other</option>
                </select>
            </div>
        </div>

        <div class="text-end">
            <button type="submit" class="btn btn-primary px-4">Update Employee</button>
        </div>
    </form>
</div>

<?php include '../includes/footer.php'; ?>
