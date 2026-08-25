<?php
session_start();
if(isset($_SESSION['user_id'])) {
    if($_SESSION['user_role'] === 'superadmin' || $_SESSION['user_role'] === 'hr') {
        header("Location: admin/dashboard.php");
    } else {
        header("Location: employee/dashboard.php");
    }
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - WorkSphere</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Custom CSS -->
    <link rel="stylesheet" href="assets/css/style.css">
    <style>
        body {
            background-color: var(--color-primary-50);
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
        }
        .login-card {
            max-width: 400px;
            width: 100%;
            padding: 2rem;
            border-radius: var(--radius-xl);
            box-shadow: var(--shadow-lg);
            background: white;
            border: none;
        }
        .login-logo {
            text-align: center;
            margin-bottom: 2rem;
        }
    </style>
</head>
<body>
    <div class="login-card">
        <div class="login-logo">
            <h2 class="fw-bold text-primary-custom mb-0">WorkSphere</h2>
            <p class="text-muted small">HR Management Platform</p>
        </div>
        
        <?php if(isset($_SESSION['error'])): ?>
            <div class="alert alert-danger p-2 text-center">
                <?= htmlspecialchars($_SESSION['error']) ?>
                <?php unset($_SESSION['error']); ?>
            </div>
        <?php endif; ?>

        <form action="auth/login_process.php" method="POST">
            <div class="mb-3">
                <label for="email" class="form-label text-secondary fw-semibold">Email Address</label>
                <input type="email" class="form-control" id="email" name="email" required placeholder="name@worksphere.com">
            </div>
            <div class="mb-4">
                <label for="password" class="form-label text-secondary fw-semibold">Password</label>
                <input type="password" class="form-control" id="password" name="password" required placeholder="••••••••">
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold">Sign In</button>
        </form>
        
        <div class="mt-4 text-center">
            <small class="text-muted">Demo: admin@worksphere.com / password123</small>
        </div>
    </div>
</body>
</html>
