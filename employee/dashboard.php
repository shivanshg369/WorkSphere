<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'employee') {
    header("Location: ../index.php");
    exit;
}

$user_id = $_SESSION['user_id'];

// Get employee id
$stmt = $pdo->prepare("SELECT id FROM employees WHERE user_id = ?");
$stmt->execute([$user_id]);
$emp_id = $stmt->fetchColumn();

if(!$emp_id) {
    die("Employee record not found for this user.");
}

// 1. Attendance This Month
$currentMonth = date('m');
$currentYear = date('Y');
$stmt = $pdo->prepare("SELECT COUNT(*) FROM attendance WHERE employee_id = ? AND MONTH(date) = ? AND YEAR(date) = ? AND status = 'present'");
$stmt->execute([$emp_id, $currentMonth, $currentYear]);
$attendanceCount = $stmt->fetchColumn();

// 2. Pending Leaves
$stmt = $pdo->prepare("SELECT COUNT(*) FROM leaves WHERE employee_id = ? AND status = 'pending'");
$stmt->execute([$emp_id]);
$pendingLeaves = $stmt->fetchColumn();

// 3. Announcements count
$stmt = $pdo->query("SELECT COUNT(*) FROM announcements WHERE is_active = 1 AND expires_at > NOW()");
$announcementCount = $stmt->fetchColumn();

// 4. Latest Salary
$stmt = $pdo->prepare("SELECT net_salary FROM payroll WHERE employee_id = ? ORDER BY year DESC, month DESC LIMIT 1");
$stmt->execute([$emp_id]);
$latestSalary = $stmt->fetchColumn();
$latestSalary = $latestSalary ? '$' . number_format($latestSalary, 2) : 'N/A';

// 5. Today's Attendance Status
$today = date('Y-m-d');
$stmt = $pdo->prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?");
$stmt->execute([$emp_id, $today]);
$todayAttendance = $stmt->fetch();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <h2 class="fw-bold mb-1">Dashboard</h2>
        <p class="text-muted">Welcome back, <?= htmlspecialchars($_SESSION['user_name']) ?>. Here's your overview.</p>
    </div>
</div>

<div class="card p-4 mb-4">
    <div class="d-flex justify-content-between align-items-center flex-wrap">
        <div>
            <h5 class="fw-bold mb-1">Today's Attendance</h5>
            <p class="text-muted small mb-0">
                <?php if($todayAttendance): ?>
                    Checked in at <?= date('h:i A', strtotime($todayAttendance['check_in'])) ?>
                <?php else: ?>
                    You have not checked in today.
                <?php endif; ?>
            </p>
        </div>
        <div>
            <?php if($todayAttendance): ?>
                <span class="badge badge-<?= $todayAttendance['status'] ?> badge-status px-3 py-2 fs-6">
                    <?= ucfirst($todayAttendance['status']) ?>
                </span>
            <?php else: ?>
                <form action="attendance.php" method="POST">
                    <input type="hidden" name="action" value="check_in">
                    <button type="submit" class="btn btn-primary px-4 py-2">Check In Now</button>
                </form>
            <?php endif; ?>
        </div>
    </div>
</div>

<div class="row">
    <div class="col-md-3">
        <div class="card p-3 d-flex flex-row align-items-center mb-4">
            <div class="rounded p-3 bg-success bg-opacity-10 text-success me-3">
                <i class="fas fa-calendar-check fs-4"></i>
            </div>
            <div>
                <div class="text-muted small">Attendance This Month</div>
                <div class="fs-4 fw-bold"><?= $attendanceCount ?> days</div>
            </div>
        </div>
    </div>
    
    <div class="col-md-3">
        <div class="card p-3 d-flex flex-row align-items-center mb-4">
            <div class="rounded p-3 bg-warning bg-opacity-10 text-warning me-3">
                <i class="fas fa-plane-departure fs-4"></i>
            </div>
            <div>
                <div class="text-muted small">Pending Leaves</div>
                <div class="fs-4 fw-bold"><?= $pendingLeaves ?></div>
            </div>
        </div>
    </div>

    <div class="col-md-3">
        <div class="card p-3 d-flex flex-row align-items-center mb-4">
            <div class="rounded p-3 bg-primary bg-opacity-10 text-primary me-3">
                <i class="fas fa-bullhorn fs-4"></i>
            </div>
            <div>
                <div class="text-muted small">Announcements</div>
                <div class="fs-4 fw-bold"><?= $announcementCount ?></div>
            </div>
        </div>
    </div>

    <div class="col-md-3">
        <div class="card p-3 d-flex flex-row align-items-center mb-4">
            <div class="rounded p-3 bg-info bg-opacity-10 text-info me-3">
                <i class="fas fa-file-invoice-dollar fs-4"></i>
            </div>
            <div>
                <div class="text-muted small">Latest Salary</div>
                <div class="fs-4 fw-bold"><?= $latestSalary ?></div>
            </div>
        </div>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
