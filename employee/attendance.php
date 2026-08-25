<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'employee') {
    header("Location: ../index.php");
    exit;
}

$user_id = $_SESSION['user_id'];
$stmt = $pdo->prepare("SELECT id FROM employees WHERE user_id = ?");
$stmt->execute([$user_id]);
$emp_id = $stmt->fetchColumn();

// Handle Check In / Check Out
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    $today = date('Y-m-d');
    $now = date('Y-m-d H:i:s');
    
    if ($_POST['action'] === 'check_in') {
        try {
            $stmt = $pdo->prepare("INSERT INTO attendance (employee_id, date, check_in, status) VALUES (?, ?, ?, 'present')");
            $stmt->execute([$emp_id, $today, $now]);
            $_SESSION['success'] = "Checked in successfully at " . date('h:i A');
        } catch(PDOException $e) {
            $_SESSION['error'] = "You have already checked in today.";
        }
    } elseif ($_POST['action'] === 'check_out') {
        try {
            // Get check in time to calculate work hours
            $stmt = $pdo->prepare("SELECT check_in FROM attendance WHERE employee_id = ? AND date = ?");
            $stmt->execute([$emp_id, $today]);
            $record = $stmt->fetch();
            
            if($record && $record['check_in']) {
                $check_in_time = strtotime($record['check_in']);
                $check_out_time = strtotime($now);
                $diff_hours = round(($check_out_time - $check_in_time) / 3600, 2);
                
                $stmt = $pdo->prepare("UPDATE attendance SET check_out = ?, work_hours = ? WHERE employee_id = ? AND date = ?");
                $stmt->execute([$now, $diff_hours, $emp_id, $today]);
                $_SESSION['success'] = "Checked out successfully at " . date('h:i A');
            } else {
                $_SESSION['error'] = "Cannot check out without checking in first.";
            }
        } catch(PDOException $e) {
            $_SESSION['error'] = "Error updating check out time.";
        }
    }
    header("Location: attendance.php");
    exit;
}

// Fetch today's record to determine button states
$today = date('Y-m-d');
$stmt = $pdo->prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ?");
$stmt->execute([$emp_id, $today]);
$todayRecord = $stmt->fetch();

// Fetch attendance history
$monthFilter = $_GET['month'] ?? date('m');
$yearFilter = $_GET['year'] ?? date('Y');

$stmt = $pdo->prepare("SELECT * FROM attendance WHERE employee_id = ? AND MONTH(date) = ? AND YEAR(date) = ? ORDER BY date DESC");
$stmt->execute([$emp_id, $monthFilter, $yearFilter]);
$history = $stmt->fetchAll();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">My Attendance</h2>
</div>

<div class="row mb-4">
    <div class="col-md-6">
        <div class="card p-4 h-100 text-center d-flex flex-column justify-content-center align-items-center">
            <h5 class="fw-bold mb-3">Today's Status</h5>
            
            <?php if(!$todayRecord): ?>
                <div class="mb-3 text-muted">You have not checked in yet.</div>
                <form action="attendance.php" method="POST">
                    <input type="hidden" name="action" value="check_in">
                    <button type="submit" class="btn btn-primary btn-lg rounded-pill px-5 shadow-sm">
                        <i class="fas fa-sign-in-alt me-2"></i> Check In
                    </button>
                </form>
            <?php elseif($todayRecord && !$todayRecord['check_out']): ?>
                <div class="mb-3 text-success fw-bold">
                    <i class="fas fa-check-circle me-1"></i> Checked in at <?= date('h:i A', strtotime($todayRecord['check_in'])) ?>
                </div>
                <form action="attendance.php" method="POST">
                    <input type="hidden" name="action" value="check_out">
                    <button type="submit" class="btn btn-warning text-dark fw-bold btn-lg rounded-pill px-5 shadow-sm">
                        <i class="fas fa-sign-out-alt me-2"></i> Check Out
                    </button>
                </form>
            <?php else: ?>
                <div class="mb-2 text-success fw-bold">
                    <i class="fas fa-check-circle me-1"></i> Checked in at <?= date('h:i A', strtotime($todayRecord['check_in'])) ?>
                </div>
                <div class="mb-3 text-secondary fw-bold">
                    <i class="fas fa-sign-out-alt me-1"></i> Checked out at <?= date('h:i A', strtotime($todayRecord['check_out'])) ?>
                </div>
                <div class="badge badge-success px-3 py-2 fs-6">
                    Total Hours: <?= $todayRecord['work_hours'] ?>
                </div>
            <?php endif; ?>
        </div>
    </div>
    
    <div class="col-md-6">
        <div class="card p-4 h-100">
            <h5 class="fw-bold mb-3">Summary (<?= date('F Y', mktime(0,0,0,$monthFilter,10,$yearFilter)) ?>)</h5>
            <?php
                $daysPresent = 0;
                $daysAbsent = 0;
                $daysLate = 0;
                foreach($history as $r) {
                    if($r['status'] == 'present') $daysPresent++;
                    if($r['status'] == 'absent') $daysAbsent++;
                    if($r['status'] == 'late') $daysLate++;
                }
            ?>
            <div class="d-flex justify-content-between mb-2">
                <span class="text-muted">Present</span>
                <span class="fw-bold text-success"><?= $daysPresent ?> days</span>
            </div>
            <div class="d-flex justify-content-between mb-2">
                <span class="text-muted">Absent</span>
                <span class="fw-bold text-danger"><?= $daysAbsent ?> days</span>
            </div>
            <div class="d-flex justify-content-between">
                <span class="text-muted">Late</span>
                <span class="fw-bold text-warning"><?= $daysLate ?> days</span>
            </div>
        </div>
    </div>
</div>

<div class="card p-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <h5 class="fw-bold mb-0">Attendance History</h5>
        <form method="GET" class="d-flex gap-2">
            <select name="month" class="form-select form-select-sm" onchange="this.form.submit()">
                <?php for($i=1; $i<=12; $i++): ?>
                    <option value="<?= $i ?>" <?= $monthFilter == $i ? 'selected' : '' ?>><?= date('M', mktime(0,0,0,$i,10)) ?></option>
                <?php endfor; ?>
            </select>
            <select name="year" class="form-select form-select-sm" onchange="this.form.submit()">
                <?php $cy = date('Y'); for($i=$cy-2; $i<=$cy; $i++): ?>
                    <option value="<?= $i ?>" <?= $yearFilter == $i ? 'selected' : '' ?>><?= $i ?></option>
                <?php endfor; ?>
            </select>
        </form>
    </div>

    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Work Hours</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($history as $record): ?>
                <tr>
                    <td><?= date('M d, Y', strtotime($record['date'])) ?></td>
                    <td><?= $record['check_in'] ? date('h:i A', strtotime($record['check_in'])) : '-' ?></td>
                    <td><?= $record['check_out'] ? date('h:i A', strtotime($record['check_out'])) : '-' ?></td>
                    <td><?= $record['work_hours'] > 0 ? $record['work_hours'] . ' hrs' : '-' ?></td>
                    <td>
                        <span class="badge badge-<?= $record['status'] ?> badge-status">
                            <?= ucfirst($record['status']) ?>
                        </span>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if(count($history) === 0): ?>
                <tr><td colspan="5" class="text-center py-4">No records found for this month.</td></tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
