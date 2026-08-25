<?php
// includes/sidebar.php
$role = $_SESSION['user_role'] ?? '';
$current_page = basename($_SERVER['PHP_SELF']);
?>
<nav id="sidebar">
    <div class="sidebar-header d-flex align-items-center">
        <i class="fas fa-globe text-primary-custom fs-3 me-2"></i>
        <h4 class="mb-0 text-primary-custom fw-bold">WorkSphere</h4>
    </div>

    <ul class="list-unstyled components">
        <?php if($role === 'superadmin' || $role === 'hr'): ?>
            <li class="<?= $current_page == 'dashboard.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>admin/dashboard.php"><i class="fas fa-chart-line me-2"></i> Dashboard</a>
            </li>
            <li class="<?= $current_page == 'employees.php' || strpos($_SERVER['PHP_SELF'], 'employees/') !== false ? 'active' : '' ?>">
                <a href="<?= $base_url ?>admin/employees.php"><i class="fas fa-users me-2"></i> Employees</a>
            </li>
            <li class="<?= $current_page == 'departments.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>admin/departments.php"><i class="fas fa-building me-2"></i> Departments</a>
            </li>
            <li class="<?= $current_page == 'attendance.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>admin/attendance.php"><i class="fas fa-calendar-check me-2"></i> Attendance</a>
            </li>
            <li class="<?= $current_page == 'leave.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>admin/leave.php"><i class="fas fa-plane-departure me-2"></i> Leave Requests</a>
            </li>
            <li class="<?= $current_page == 'payroll.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>admin/payroll.php"><i class="fas fa-file-invoice-dollar me-2"></i> Payroll</a>
            </li>
        <?php else: ?>
            <li class="<?= $current_page == 'dashboard.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>employee/dashboard.php"><i class="fas fa-chart-line me-2"></i> Dashboard</a>
            </li>
            <li class="<?= $current_page == 'attendance.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>employee/attendance.php"><i class="fas fa-calendar-check me-2"></i> My Attendance</a>
            </li>
            <li class="<?= $current_page == 'leave.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>employee/leave.php"><i class="fas fa-plane-departure me-2"></i> My Leaves</a>
            </li>
            <li class="<?= $current_page == 'payroll.php' ? 'active' : '' ?>">
                <a href="<?= $base_url ?>employee/payroll.php"><i class="fas fa-file-invoice-dollar me-2"></i> My Payslips</a>
            </li>
        <?php endif; ?>
    </ul>
</nav>
