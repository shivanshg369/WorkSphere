<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

// Handle Generate Payroll
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'generate') {
    $emp_id = (int)$_POST['employee_id'];
    $month = (int)$_POST['month'];
    $year = (int)$_POST['year'];
    
    // Get basic salary
    $stmt = $pdo->prepare("SELECT salary FROM employees WHERE id = ?");
    $stmt->execute([$emp_id]);
    $emp = $stmt->fetch();
    
    if($emp) {
        $basic = $emp['salary'];
        $hra = (float)$_POST['hra'];
        $transport = (float)$_POST['transport'];
        $medical = (float)$_POST['medical'];
        $other_allow = (float)$_POST['other_allowance'];
        
        $tax = (float)$_POST['tax'];
        $pf = (float)$_POST['pf'];
        $insurance = (float)$_POST['insurance'];
        $other_deduct = (float)$_POST['other_deduction'];
        
        $bonus = (float)$_POST['bonus'];
        
        $net_salary = $basic + ($hra + $transport + $medical + $other_allow) + $bonus - ($tax + $pf + $insurance + $other_deduct);
        
        try {
            $sql = "INSERT INTO payroll (employee_id, month, year, basic_salary, hra, transport, medical, other_allowance, tax, pf, insurance, other_deduction, bonus, net_salary, generated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$emp_id, $month, $year, $basic, $hra, $transport, $medical, $other_allow, $tax, $pf, $insurance, $other_deduct, $bonus, $net_salary, $_SESSION['user_id']]);
            
            $_SESSION['success'] = "Payroll generated successfully!";
        } catch (PDOException $e) {
            $_SESSION['error'] = "Payroll for this employee and month already exists or there was an error.";
        }
    }
    header("Location: payroll.php");
    exit;
}

// Fetch all employees for the generate dropdown
$employees = $pdo->query("SELECT e.id, e.employee_code, u.name FROM employees e JOIN users u ON e.user_id = u.id WHERE e.status = 'active'")->fetchAll();

// Fetch payroll records
$query = "SELECT p.*, e.employee_code, u.name as employee_name 
          FROM payroll p 
          JOIN employees e ON p.employee_id = e.id 
          JOIN users u ON e.user_id = u.id 
          ORDER BY p.year DESC, p.month DESC, u.name ASC";
$payrolls = $pdo->query($query)->fetchAll();

include '../includes/header.php';
?>

<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Payroll Management</h2>
    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#generatePayrollModal">
        <i class="fas fa-plus me-2"></i> Generate Payroll
    </button>
</div>

<div class="card p-4">
    <div class="table-container">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Employee</th>
                    <th>Period</th>
                    <th>Basic</th>
                    <th>Allowances</th>
                    <th>Deductions</th>
                    <th>Net Salary</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($payrolls as $pay): ?>
                <?php
                    $allowances = $pay['hra'] + $pay['transport'] + $pay['medical'] + $pay['other_allowance'] + $pay['bonus'];
                    $deductions = $pay['tax'] + $pay['pf'] + $pay['insurance'] + $pay['other_deduction'];
                ?>
                <tr>
                    <td>
                        <div class="fw-semibold"><?= htmlspecialchars($pay['employee_name']) ?></div>
                        <div class="text-muted small"><?= htmlspecialchars($pay['employee_code']) ?></div>
                    </td>
                    <td>
                        <?= date("F", mktime(0, 0, 0, $pay['month'], 10)) ?> <?= $pay['year'] ?>
                    </td>
                    <td>$<?= number_format($pay['basic_salary'], 2) ?></td>
                    <td class="text-success">+$<?= number_format($allowances, 2) ?></td>
                    <td class="text-danger">-$<?= number_format($deductions, 2) ?></td>
                    <td class="fw-bold">$<?= number_format($pay['net_salary'], 2) ?></td>
                    <td>
                        <span class="badge badge-<?= $pay['status'] == 'paid' ? 'success' : 'warning' ?> badge-status">
                            <?= ucfirst($pay['status']) ?>
                        </span>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if(count($payrolls) === 0): ?>
                <tr><td colspan="7" class="text-center py-4">No payroll records found.</td></tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Generate Payroll Modal -->
<div class="modal fade" id="generatePayrollModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <form action="payroll.php" method="POST">
                <input type="hidden" name="action" value="generate">
                <div class="modal-header">
                    <h5 class="modal-title fw-bold">Generate Payroll</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row mb-3">
                        <div class="col-md-4">
                            <label class="form-label">Employee</label>
                            <select name="employee_id" class="form-select" required>
                                <option value="">Select Employee...</option>
                                <?php foreach($employees as $emp): ?>
                                    <option value="<?= $emp['id'] ?>"><?= htmlspecialchars($emp['name']) ?> (<?= $emp['employee_code'] ?>)</option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">Month</label>
                            <select name="month" class="form-select" required>
                                <?php for($i=1; $i<=12; $i++): ?>
                                    <option value="<?= $i ?>" <?= date('n') == $i ? 'selected' : '' ?>><?= date('F', mktime(0,0,0,$i,10)) ?></option>
                                <?php endfor; ?>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">Year</label>
                            <select name="year" class="form-select" required>
                                <?php $currentYear = date('Y'); for($i=$currentYear-2; $i<=$currentYear+1; $i++): ?>
                                    <option value="<?= $i ?>" <?= $i == $currentYear ? 'selected' : '' ?>><?= $i ?></option>
                                <?php endfor; ?>
                            </select>
                        </div>
                    </div>
                    
                    <div class="row">
                        <div class="col-md-6">
                            <h6 class="fw-bold text-success mb-3 border-bottom pb-2">Allowances & Bonus</h6>
                            <div class="mb-2"><label class="small">HRA</label><input type="number" step="0.01" name="hra" class="form-control form-control-sm" value="0"></div>
                            <div class="mb-2"><label class="small">Transport</label><input type="number" step="0.01" name="transport" class="form-control form-control-sm" value="0"></div>
                            <div class="mb-2"><label class="small">Medical</label><input type="number" step="0.01" name="medical" class="form-control form-control-sm" value="0"></div>
                            <div class="mb-2"><label class="small">Other</label><input type="number" step="0.01" name="other_allowance" class="form-control form-control-sm" value="0"></div>
                            <div class="mb-2"><label class="small fw-bold">Bonus</label><input type="number" step="0.01" name="bonus" class="form-control form-control-sm border-success" value="0"></div>
                        </div>
                        <div class="col-md-6">
                            <h6 class="fw-bold text-danger mb-3 border-bottom pb-2">Deductions</h6>
                            <div class="mb-2"><label class="small">Tax</label><input type="number" step="0.01" name="tax" class="form-control form-control-sm" value="0"></div>
                            <div class="mb-2"><label class="small">Provident Fund (PF)</label><input type="number" step="0.01" name="pf" class="form-control form-control-sm" value="0"></div>
                            <div class="mb-2"><label class="small">Insurance</label><input type="number" step="0.01" name="insurance" class="form-control form-control-sm" value="0"></div>
                            <div class="mb-2"><label class="small">Other</label><input type="number" step="0.01" name="other_deduction" class="form-control form-control-sm" value="0"></div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-primary">Generate Payslip</button>
                </div>
            </form>
        </div>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
