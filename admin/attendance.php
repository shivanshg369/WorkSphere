<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

$dateFilter = $_GET['date'] ?? date('Y-m-d');

$query = "SELECT a.*, e.employee_code, u.name as employee_name 
          FROM attendance a 
          JOIN employees e ON a.employee_id = e.id 
          JOIN users u ON e.user_id = u.id 
          WHERE a.date = ? 
          ORDER BY u.name ASC";
$stmt = $pdo->prepare($query);
$stmt->execute([$dateFilter]);
$attendance = $stmt->fetchAll();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Attendance Tracker</h2>
</div>

<div class="card p-4">
    <form method="GET" class="row g-3 mb-4 align-items-end">
        <div class="col-md-4">
            <label class="form-label">Filter by Date</label>
            <input type="date" name="date" class="form-control" value="<?= htmlspecialchars($dateFilter) ?>">
        </div>
        <div class="col-md-2">
            <button type="submit" class="btn btn-primary w-100">Filter</button>
        </div>
    </form>

    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Work Hours</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($attendance as $record): ?>
                <tr>
                    <td>
                        <div class="fw-semibold"><?= htmlspecialchars($record['employee_name']) ?></div>
                        <div class="text-muted small"><?= htmlspecialchars($record['employee_code']) ?></div>
                    </td>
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
                <?php if(count($attendance) === 0): ?>
                <tr><td colspan="6" class="text-center py-4">No attendance records found for this date.</td></tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
