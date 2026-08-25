<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

$query = "SELECT e.*, d.name as department_name, u.name as user_name, u.email 
          FROM employees e 
          JOIN users u ON e.user_id = u.id 
          JOIN departments d ON e.department_id = d.id 
          ORDER BY e.created_at DESC";
$employees = $pdo->query($query)->fetchAll();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Employees</h2>
    <a href="../employees/add.php" class="btn btn-primary">
        <i class="fas fa-plus me-2"></i> Add Employee
    </a>
</div>

<div class="card p-4">
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Emp ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($employees as $emp): ?>
                <tr>
                    <td class="fw-semibold text-primary-custom"><?= htmlspecialchars($emp['employee_code']) ?></td>
                    <td>
                        <div class="fw-semibold"><?= htmlspecialchars($emp['user_name']) ?></div>
                        <div class="text-muted small"><?= htmlspecialchars($emp['email']) ?></div>
                    </td>
                    <td><?= htmlspecialchars($emp['department_name']) ?></td>
                    <td><?= htmlspecialchars($emp['designation']) ?></td>
                    <td>
                        <?php 
                        $badgeClass = 'success';
                        if($emp['status'] == 'inactive') $badgeClass = 'secondary';
                        if($emp['status'] == 'terminated') $badgeClass = 'danger';
                        if($emp['status'] == 'on-leave') $badgeClass = 'warning';
                        ?>
                        <span class="badge badge-<?= $badgeClass ?> badge-status">
                            <?= ucfirst($emp['status']) ?>
                        </span>
                    </td>
                    <td>
                        <a href="../employees/view.php?id=<?= $emp['id'] ?>" class="btn btn-sm btn-info text-white btn-icon me-1" title="View"><i class="fas fa-eye"></i></a>
                        <a href="../employees/edit.php?id=<?= $emp['id'] ?>" class="btn btn-sm btn-primary btn-icon me-1" title="Edit"><i class="fas fa-edit"></i></a>
                        <a href="../employees/delete.php?id=<?= $emp['id'] ?>" class="btn btn-sm btn-danger btn-icon" title="Delete" onclick="return confirmDelete()"><i class="fas fa-trash"></i></a>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if(count($employees) === 0): ?>
                <tr><td colspan="6" class="text-center py-4">No employees found.</td></tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
