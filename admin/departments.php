<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

// Handle Add Department
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add') {
    $name = trim($_POST['name']);
    $description = trim($_POST['description']);
    $created_by = $_SESSION['user_id'];
    
    if (!empty($name)) {
        try {
            $stmt = $pdo->prepare("INSERT INTO departments (name, description, created_by) VALUES (?, ?, ?)");
            $stmt->execute([$name, $description, $created_by]);
            $_SESSION['success'] = "Department added successfully!";
        } catch (PDOException $e) {
            $_SESSION['error'] = "Error adding department. Name might already exist.";
        }
    }
    header("Location: departments.php");
    exit;
}

// Handle Delete Department
if (isset($_GET['delete'])) {
    $id = (int)$_GET['delete'];
    try {
        $stmt = $pdo->prepare("DELETE FROM departments WHERE id = ?");
        $stmt->execute([$id]);
        $_SESSION['success'] = "Department deleted successfully!";
    } catch (PDOException $e) {
        $_SESSION['error'] = "Cannot delete department as it has associated employees.";
    }
    header("Location: departments.php");
    exit;
}

$departments = $pdo->query("SELECT d.*, u.name as head_name FROM departments d LEFT JOIN users u ON d.head_id = u.id ORDER BY d.name")->fetchAll();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Departments</h2>
    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addDepartmentModal">
        <i class="fas fa-plus me-2"></i> Add Department
    </button>
</div>

<div class="card p-4">
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Head</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($departments as $dept): ?>
                <tr>
                    <td class="fw-semibold"><?= htmlspecialchars($dept['name']) ?></td>
                    <td><?= htmlspecialchars($dept['description']) ?></td>
                    <td><?= $dept['head_name'] ? htmlspecialchars($dept['head_name']) : '<span class="text-muted">Not Assigned</span>' ?></td>
                    <td>
                        <span class="badge badge-<?= $dept['is_active'] ? 'success' : 'danger' ?> badge-status">
                            <?= $dept['is_active'] ? 'Active' : 'Inactive' ?>
                        </span>
                    </td>
                    <td>
                        <a href="departments.php?delete=<?= $dept['id'] ?>" class="btn btn-sm btn-danger btn-icon" onclick="return confirmDelete('Are you sure you want to delete this department?')">
                            <i class="fas fa-trash"></i>
                        </a>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if(count($departments) === 0): ?>
                <tr><td colspan="5" class="text-center py-4">No departments found.</td></tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Add Modal -->
<div class="modal fade" id="addDepartmentModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <form action="departments.php" method="POST">
                <input type="hidden" name="action" value="add">
                <div class="modal-header">
                    <h5 class="modal-title fw-bold">Add Department</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="mb-3">
                        <label class="form-label">Department Name</label>
                        <input type="text" name="name" class="form-control" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Description</label>
                        <textarea name="description" class="form-control" rows="3"></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-primary">Save Department</button>
                </div>
            </form>
        </div>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
