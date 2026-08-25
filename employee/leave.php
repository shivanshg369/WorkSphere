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

// Handle Leave Submission
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'request') {
    $type = $_POST['type'];
    $start_date = $_POST['start_date'];
    $end_date = $_POST['end_date'];
    $reason = trim($_POST['reason']);
    
    // Calculate total days
    $start = new DateTime($start_date);
    $end = new DateTime($end_date);
    $diff = $start->diff($end);
    $total_days = $diff->days + 1; // inclusive
    
    if($start > $end) {
        $_SESSION['error'] = "End date cannot be before start date.";
    } else {
        try {
            $stmt = $pdo->prepare("INSERT INTO leaves (employee_id, type, start_date, end_date, reason, total_days, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')");
            $stmt->execute([$emp_id, $type, $start_date, $end_date, $reason, $total_days]);
            $_SESSION['success'] = "Leave request submitted successfully.";
        } catch(PDOException $e) {
            $_SESSION['error'] = "Error submitting leave request.";
        }
    }
    header("Location: leave.php");
    exit;
}

// Fetch user's leave requests
$stmt = $pdo->prepare("SELECT * FROM leaves WHERE employee_id = ? ORDER BY created_at DESC");
$stmt->execute([$emp_id]);
$leaves = $stmt->fetchAll();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">My Leaves</h2>
    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#requestLeaveModal">
        <i class="fas fa-plus me-2"></i> Request Leave
    </button>
</div>

<div class="card p-4">
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Type</th>
                    <th>Date Range</th>
                    <th>Days</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Remarks</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($leaves as $leave): ?>
                <tr>
                    <td class="fw-semibold"><?= ucfirst($leave['type']) ?></td>
                    <td>
                        <div class="small"><?= date('M d, Y', strtotime($leave['start_date'])) ?> to</div>
                        <div class="small"><?= date('M d, Y', strtotime($leave['end_date'])) ?></div>
                    </td>
                    <td><?= $leave['total_days'] ?></td>
                    <td>
                        <span class="d-inline-block text-truncate" style="max-width: 150px;" title="<?= htmlspecialchars($leave['reason']) ?>">
                            <?= htmlspecialchars($leave['reason']) ?>
                        </span>
                    </td>
                    <td>
                        <span class="badge badge-<?= $leave['status'] == 'approved' ? 'success' : ($leave['status'] == 'rejected' ? 'danger' : 'pending') ?> badge-status">
                            <?= ucfirst($leave['status']) ?>
                        </span>
                    </td>
                    <td class="text-muted small">
                        <?= $leave['admin_remarks'] ? htmlspecialchars($leave['admin_remarks']) : '-' ?>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if(count($leaves) === 0): ?>
                <tr><td colspan="6" class="text-center py-4">No leave requests found.</td></tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Request Leave Modal -->
<div class="modal fade" id="requestLeaveModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <form action="leave.php" method="POST">
                <input type="hidden" name="action" value="request">
                <div class="modal-header">
                    <h5 class="modal-title fw-bold">Request Leave</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="mb-3">
                        <label class="form-label">Leave Type</label>
                        <select name="type" class="form-select" required>
                            <option value="sick">Sick Leave</option>
                            <option value="casual">Casual Leave</option>
                            <option value="annual">Annual Leave</option>
                            <option value="unpaid">Unpaid Leave</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div class="row mb-3">
                        <div class="col-6">
                            <label class="form-label">Start Date</label>
                            <input type="date" name="start_date" class="form-control" min="<?= date('Y-m-d') ?>" required>
                        </div>
                        <div class="col-6">
                            <label class="form-label">End Date</label>
                            <input type="date" name="end_date" class="form-control" min="<?= date('Y-m-d') ?>" required>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Reason</label>
                        <textarea name="reason" class="form-control" rows="3" required></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-primary">Submit Request</button>
                </div>
            </form>
        </div>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
