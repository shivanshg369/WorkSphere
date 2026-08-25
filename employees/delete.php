<?php
require_once '../config/database.php';
session_start();

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'superadmin' && $_SESSION['user_role'] !== 'hr')) {
    header("Location: ../index.php");
    exit;
}

if (isset($_GET['id'])) {
    $id = (int)$_GET['id'];
    try {
        // Need to delete user as well, but employees have a foreign key to users.
        // Let's find the user_id first
        $stmt = $pdo->prepare("SELECT user_id FROM employees WHERE id = ?");
        $stmt->execute([$id]);
        $emp = $stmt->fetch();
        
        if ($emp) {
            $pdo->beginTransaction();
            // Delete employee (this also cascades to attendance/leaves/payroll based on our schema)
            $delEmp = $pdo->prepare("DELETE FROM employees WHERE id = ?");
            $delEmp->execute([$id]);
            
            // Delete user
            $delUser = $pdo->prepare("DELETE FROM users WHERE id = ?");
            $delUser->execute([$emp['user_id']]);
            
            $pdo->commit();
            $_SESSION['success'] = "Employee and associated user account deleted successfully.";
        }
    } catch (PDOException $e) {
        $pdo->rollBack();
        $_SESSION['error'] = "Could not delete employee. They may have dependent records.";
    }
}
header("Location: ../admin/employees.php");
exit;
