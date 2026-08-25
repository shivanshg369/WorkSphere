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

// Fetch user's payslips
$stmt = $pdo->prepare("SELECT * FROM payroll WHERE employee_id = ? ORDER BY year DESC, month DESC");
$stmt->execute([$emp_id]);
$payrolls = $stmt->fetchAll();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">My Payslips</h2>
</div>

<div class="row">
    <?php foreach($payrolls as $pay): ?>
    <?php
        $allowances = $pay['hra'] + $pay['transport'] + $pay['medical'] + $pay['other_allowance'] + $pay['bonus'];
        $deductions = $pay['tax'] + $pay['pf'] + $pay['insurance'] + $pay['other_deduction'];
        $monthName = date('F', mktime(0, 0, 0, $pay['month'], 10));
    ?>
    <div class="col-md-6 mb-4">
        <div class="card p-0 border-0 shadow-sm overflow-hidden h-100">
            <div class="bg-light p-3 border-bottom d-flex justify-content-between align-items-center">
                <h5 class="fw-bold mb-0 text-primary-custom"><?= $monthName ?> <?= $pay['year'] ?></h5>
                <span class="badge badge-<?= $pay['status'] == 'paid' ? 'success' : 'warning' ?> badge-status">
                    <?= ucfirst($pay['status']) ?>
                </span>
            </div>
            <div class="p-4">
                <div class="row mb-3">
                    <div class="col-6">
                        <div class="text-muted small">Basic Salary</div>
                        <div class="fw-semibold">$<?= number_format($pay['basic_salary'], 2) ?></div>
                    </div>
                    <div class="col-6 text-end">
                        <div class="text-muted small">Net Salary</div>
                        <div class="fs-4 fw-bold text-success">$<?= number_format($pay['net_salary'], 2) ?></div>
                    </div>
                </div>
                
                <hr>
                
                <div class="row small">
                    <div class="col-6">
                        <h6 class="fw-bold mb-2">Earnings</h6>
                        <div class="d-flex justify-content-between"><span>HRA</span> <span>$<?= number_format($pay['hra'], 2) ?></span></div>
                        <div class="d-flex justify-content-between"><span>Transport</span> <span>$<?= number_format($pay['transport'], 2) ?></span></div>
                        <div class="d-flex justify-content-between"><span>Medical</span> <span>$<?= number_format($pay['medical'], 2) ?></span></div>
                        <div class="d-flex justify-content-between"><span>Bonus</span> <span>$<?= number_format($pay['bonus'], 2) ?></span></div>
                        <div class="d-flex justify-content-between fw-bold mt-1 text-success"><span>Total Earnings</span> <span>$<?= number_format($pay['basic_salary'] + $allowances, 2) ?></span></div>
                    </div>
                    <div class="col-6 border-start">
                        <h6 class="fw-bold mb-2">Deductions</h6>
                        <div class="d-flex justify-content-between"><span>Tax</span> <span>$<?= number_format($pay['tax'], 2) ?></span></div>
                        <div class="d-flex justify-content-between"><span>PF</span> <span>$<?= number_format($pay['pf'], 2) ?></span></div>
                        <div class="d-flex justify-content-between"><span>Insurance</span> <span>$<?= number_format($pay['insurance'], 2) ?></span></div>
                        <div class="d-flex justify-content-between mt-1 text-muted"><span>Total Deductions</span> <span>$<?= number_format($deductions, 2) ?></span></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <?php endforeach; ?>
    
    <?php if(count($payrolls) === 0): ?>
    <div class="col-12">
        <div class="card p-5 text-center text-muted">
            <i class="fas fa-file-invoice-dollar fs-1 mb-3"></i>
            <h5>No payslips generated yet.</h5>
        </div>
    </div>
    <?php endif; ?>
</div>

<?php include '../includes/footer.php'; ?>
