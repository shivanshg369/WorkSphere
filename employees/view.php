<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id'])) {
    header("Location: ../index.php");
    exit;
}

if (!isset($_GET['id'])) {
    header("Location: ../admin/employees.php");
    exit;
}

$id = (int)$_GET['id'];
$stmt = $pdo->prepare("
    SELECT e.*, d.name as department_name, u.name as user_name, u.email, u.role, u.is_active 
    FROM employees e 
    JOIN users u ON e.user_id = u.id 
    JOIN departments d ON e.department_id = d.id 
    WHERE e.id = ?
");
$stmt->execute([$id]);
$emp = $stmt->fetch();

if (!$emp) {
    header("Location: ../admin/employees.php");
    exit;
}

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Employee Profile</h2>
    <a href="javascript:history.back()" class="btn btn-secondary">
        <i class="fas fa-arrow-left me-2"></i> Back
    </a>
</div>

<div class="row">
    <div class="col-md-4 mb-4">
        <div class="card p-4 text-center">
            <div class="rounded-circle bg-primary bg-opacity-10 text-primary mx-auto mb-3 d-flex justify-content-center align-items-center" style="width: 100px; height: 100px; font-size: 2.5rem;">
                <?= strtoupper(substr($emp['user_name'], 0, 1)) ?>
            </div>
            <h4 class="fw-bold mb-1"><?= htmlspecialchars($emp['user_name']) ?></h4>
            <p class="text-muted mb-3"><?= htmlspecialchars($emp['designation']) ?></p>
            <div class="mb-3">
                <span class="badge badge-<?= $emp['status'] == 'active' ? 'success' : 'secondary' ?> badge-status px-3 py-2">
                    <?= ucfirst($emp['status']) ?>
                </span>
            </div>
            <hr>
            <div class="text-start mt-3">
                <p class="mb-2"><i class="fas fa-envelope text-muted me-2 w-20px"></i> <?= htmlspecialchars($emp['email']) ?></p>
                <p class="mb-2"><i class="fas fa-id-badge text-muted me-2 w-20px"></i> <?= htmlspecialchars($emp['employee_code']) ?></p>
                <p class="mb-2"><i class="fas fa-building text-muted me-2 w-20px"></i> <?= htmlspecialchars($emp['department_name']) ?></p>
                <p class="mb-0"><i class="fas fa-calendar-alt text-muted me-2 w-20px"></i> Joined <?= date('M d, Y', strtotime($emp['joining_date'])) ?></p>
            </div>
        </div>
    </div>
    
    <div class="col-md-8 mb-4">
        <div class="card p-4">
            <h5 class="fw-bold text-primary-custom mb-3 border-bottom pb-2">Personal Information</h5>
            <div class="row mb-4">
                <div class="col-sm-6 mb-3">
                    <div class="text-muted small">Phone Number</div>
                    <div class="fw-semibold"><?= $emp['phone'] ? htmlspecialchars($emp['phone']) : 'Not Provided' ?></div>
                </div>
                <div class="col-sm-6 mb-3">
                    <div class="text-muted small">Date of Birth</div>
                    <div class="fw-semibold"><?= $emp['date_of_birth'] ? date('M d, Y', strtotime($emp['date_of_birth'])) : 'Not Provided' ?></div>
                </div>
                <div class="col-sm-6 mb-3">
                    <div class="text-muted small">Gender</div>
                    <div class="fw-semibold"><?= $emp['gender'] ? ucfirst($emp['gender']) : 'Not Provided' ?></div>
                </div>
                <div class="col-sm-6 mb-3">
                    <div class="text-muted small">Address</div>
                    <div class="fw-semibold">
                        <?php 
                            $addr = array_filter([$emp['address_street'], $emp['address_city'], $emp['address_state'], $emp['address_country']]);
                            echo count($addr) > 0 ? htmlspecialchars(implode(', ', $addr)) : 'Not Provided';
                        ?>
                    </div>
                </div>
            </div>

            <h5 class="fw-bold text-primary-custom mb-3 border-bottom pb-2">Emergency Contact</h5>
            <div class="row">
                <div class="col-sm-4 mb-3">
                    <div class="text-muted small">Name</div>
                    <div class="fw-semibold"><?= $emp['emergency_name'] ? htmlspecialchars($emp['emergency_name']) : 'N/A' ?></div>
                </div>
                <div class="col-sm-4 mb-3">
                    <div class="text-muted small">Relationship</div>
                    <div class="fw-semibold"><?= $emp['emergency_relationship'] ? htmlspecialchars($emp['emergency_relationship']) : 'N/A' ?></div>
                </div>
                <div class="col-sm-4 mb-3">
                    <div class="text-muted small">Phone</div>
                    <div class="fw-semibold"><?= $emp['emergency_phone'] ? htmlspecialchars($emp['emergency_phone']) : 'N/A' ?></div>
                </div>
            </div>
        </div>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
