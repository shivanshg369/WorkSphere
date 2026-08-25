<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

// Handle Approve / Reject
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    $id = (int)$_POST['leave_id'];
    $status = $_POST['action'] === 'approve' ? 'approved' : 'rejected';
    $remarks = trim($_POST['remarks']);
    
    try {
        $stmt = $pdo->prepare("UPDATE leaves SET status = ?, admin_remarks = ?, approved_by = ? WHERE id = ?");
        $stmt->execute([$status, $remarks, $_SESSION['user_id'], $id]);
        $_SESSION['success'] = "Leave request " . $status . " successfully.";
    } catch (PDOException $e) {
        $_SESSION['error'] = "Error updating leave request.";
    }
    header("Location: leave.php");
    exit;
}

$query = "SELECT l.*, e.employee_code, u.name as employee_name 
          FROM leaves l 
          JOIN employees e ON l.employee_id = e.id 
          JOIN users u ON e.user_id = u.id 
          ORDER BY l.created_at DESC";
$leaves = $pdo->query($query)->fetchAll();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Leave Requests</h2>
</div>

<div class="card p-4">
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Duration</th>
                    <th>Days</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($leaves as $leave): ?>
                <tr>
                    <td>
                        <div class="fw-semibold"><?= htmlspecialchars($leave['employee_name']) ?></div>
                        <div class="text-muted small"><?= htmlspecialchars($leave['employee_code']) ?></div>
                    </td>
                    <td><?= ucfirst($leave['type']) ?></td>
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
                    <td>
                        <?php if($leave['status'] === 'pending'): ?>
                        <button class="btn btn-sm btn-primary" data-bs-toggle="modal" data-bs-target="#actionModal<?= $leave['id'] ?>">Review</button>
                        
                        <!-- Action Modal -->
                        <div class="modal fade" id="actionModal<?= $leave['id'] ?>" tabindex="-1">
                            <div class="modal-dialog">
                                <div class="modal-content">
                                    <form action="leave.php" method="POST">
                                        <input type="hidden" name="leave_id" value="<?= $leave['id'] ?>">
                                        <div class="modal-header">
                                            <h5 class="modal-title">Review Leave Request</h5>
                                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                        </div>
                                        <div class="modal-body">
                                            <p><strong>Employee:</strong> <?= htmlspecialchars($leave['employee_name']) ?></p>
                                            <p><strong>Reason:</strong> <?= nl2br(htmlspecialchars($leave['reason'])) ?></p>
                                            <div class="mb-3">
                                                <label class="form-label">Remarks (Optional)</label>
                                                <textarea name="remarks" class="form-control" rows="2"></textarea>
                                            </div>
                                        </div>
                                        <div class="modal-footer">
                                            <button type="submit" name="action" value="reject" class="btn btn-danger">Reject</button>
                                            <button type="submit" name="action" value="approve" class="btn btn-success">Approve</button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                        <?php else: ?>
                            <span class="text-muted small">Processed</span>
                        <?php endif; ?>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if(count($leaves) === 0): ?>
                <tr><td colspan="7" class="text-center py-4">No leave requests found.</td></tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
