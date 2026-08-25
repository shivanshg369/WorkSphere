<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

// 1. Total Employees
$stmt = $pdo->query("SELECT COUNT(*) FROM employees WHERE status = 'active'");
$totalEmployees = $stmt->fetchColumn();

// 2. Total Departments
$stmt = $pdo->query("SELECT COUNT(*) FROM departments WHERE is_active = 1");
$totalDepartments = $stmt->fetchColumn();

// 3. Pending Leaves
$stmt = $pdo->query("SELECT COUNT(*) FROM leaves WHERE status = 'pending'");
$pendingLeaves = $stmt->fetchColumn();

// 4. Today's Attendance Count
$today = date('Y-m-d');
$stmt = $pdo->prepare("SELECT COUNT(*) FROM attendance WHERE date = ? AND status = 'present'");
$stmt->execute([$today]);
$presentToday = $stmt->fetchColumn();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <h2 class="fw-bold mb-1">Dashboard</h2>
        <p class="text-muted">Welcome back, <?= htmlspecialchars($_SESSION['user_name']) ?>. Here's what's happening.</p>
    </div>
</div>

<div class="row mb-4">
    <div class="col-md-3">
        <div class="card p-3 d-flex flex-row align-items-center">
            <div class="rounded p-3 bg-primary bg-opacity-10 text-primary me-3">
                <i class="fas fa-users fs-4"></i>
            </div>
            <div>
                <div class="text-muted small">Total Employees</div>
                <div class="fs-4 fw-bold"><?= $totalEmployees ?></div>
            </div>
        </div>
    </div>
    
    <div class="col-md-3">
        <div class="card p-3 d-flex flex-row align-items-center">
            <div class="rounded p-3 bg-success bg-opacity-10 text-success me-3">
                <i class="fas fa-building fs-4"></i>
            </div>
            <div>
                <div class="text-muted small">Departments</div>
                <div class="fs-4 fw-bold"><?= $totalDepartments ?></div>
            </div>
        </div>
    </div>

    <div class="col-md-3">
        <div class="card p-3 d-flex flex-row align-items-center">
            <div class="rounded p-3 bg-warning bg-opacity-10 text-warning me-3">
                <i class="fas fa-calendar-check fs-4"></i>
            </div>
            <div>
                <div class="text-muted small">Present Today</div>
                <div class="fs-4 fw-bold"><?= $presentToday ?></div>
            </div>
        </div>
    </div>

    <div class="col-md-3">
        <div class="card p-3 d-flex flex-row align-items-center">
            <div class="rounded p-3 bg-danger bg-opacity-10 text-danger me-3">
                <i class="fas fa-clock fs-4"></i>
            </div>
            <div>
                <div class="text-muted small">Pending Leaves</div>
                <div class="fs-4 fw-bold"><?= $pendingLeaves ?></div>
            </div>
        </div>
    </div>
</div>

<div class="row">
    <div class="col-md-6">
        <div class="card p-4">
            <h5 class="fw-bold mb-3">Recent Leave Requests</h5>
            <?php
            $leaveStmt = $pdo->query("SELECT l.*, e.employee_code, u.name as employee_name FROM leaves l JOIN employees e ON l.employee_id = e.id JOIN users u ON e.user_id = u.id ORDER BY l.created_at DESC LIMIT 5");
            $recentLeaves = $leaveStmt->fetchAll();
            if(count($recentLeaves) > 0):
            ?>
            <ul class="list-group list-group-flush">
                <?php foreach($recentLeaves as $l): ?>
                    <li class="list-group-item px-0 d-flex justify-content-between align-items-center">
                        <div>
                            <div class="fw-semibold"><?= htmlspecialchars($l['employee_name']) ?></div>
                            <div class="text-muted small"><?= ucfirst($l['type']) ?> Leave (<?= date('M d', strtotime($l['start_date'])) ?> to <?= date('M d', strtotime($l['end_date'])) ?>)</div>
                        </div>
                        <span class="badge badge-<?= $l['status'] == 'approved' ? 'success' : ($l['status'] == 'rejected' ? 'danger' : 'warning') ?> badge-status">
                            <?= ucfirst($l['status']) ?>
                        </span>
                    </li>
                <?php endforeach; ?>
            </ul>
            <?php else: ?>
                <p class="text-muted">No recent leave requests.</p>
            <?php endif; ?>
        </div>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
