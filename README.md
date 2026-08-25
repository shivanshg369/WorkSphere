# WorkSphere – HR Management Platform

WorkSphere is a comprehensive Human Resources Management Platform built to streamline employee management, attendance tracking, leave requests, and payroll processing.

## 🚀 Project Overview

This project was developed using a traditional full-stack approach, prioritizing core web technologies without the overhead of heavy JavaScript frameworks. It serves as a robust, understandable, and easily deployable solution suitable for academic demonstrations or small business deployments.

## 🛠 Technologies Used

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **UI Framework:** Bootstrap 5 (loaded via CDN)
- **Backend:** PHP (Native / Procedural + PDO)
- **Database:** MySQL (Relational Schema)
- **Environment:** Apache Web Server (XAMPP compatible)

## ✨ Core Features

- **Role-Based Authentication:** Secure login for Super Admins, HR Managers, and Employees.
- **Employee Management (CRUD):** Add, view, edit, and delete employee records with department association.
- **Attendance Tracking:** Real-time check-in/check-out functionality and historical attendance views.
- **Leave Management:** Employees can request time off, and admins can approve or reject them.
- **Payroll System:** Admins can dynamically generate monthly payslips based on basic salary, allowances, and deductions.
- **Dynamic Dashboards:** Tailored dashboard statistics and views depending on the logged-in user's role.

## ⚙️ Setup Instructions (XAMPP)

1. **Install XAMPP:** Ensure you have XAMPP installed with Apache and MySQL services running.
2. **Clone/Move Project:** Place the entire `WorkSphere` folder into your XAMPP `htdocs` directory (`C:\xampp\htdocs\WorkSphere`).
3. **Database Setup:**
   - Open phpMyAdmin (`http://localhost/phpmyadmin`).
   - Create a new database or simply run the SQL script.
   - Import the `database/worksphere.sql` file provided in this repository. This script will automatically create the `worksphere` database, build all necessary tables, and insert sample demo data.
4. **Configuration:**
   - The database connection is configured in `config/database.php`. The default XAMPP credentials (User: `root`, Password: `[empty]`) are already set. Modify this file only if your local MySQL requires a password.
5. **Run the Application:**
   - Open your browser and navigate to `http://localhost/WorkSphere/`.

## 🔐 Demo Credentials

Initial demo accounts are provided in the SQL seed data:

- **Super Admin:** `admin@worksphere.com` / `password123`
- **HR Manager:** `hr@worksphere.com` / `password123`
- **Employee:** `john.doe@worksphere.com` / `password123`

*(Note: Passwords are securely hashed in the database using PHP's `password_hash()` algorithm)*

## 📂 Folder Structure

```
WorkSphere/
│
├── index.php                 # Login Page (Entry Point)
├── config/                   # Configuration files
│   └── database.php          # PDO MySQL Connection
├── database/                 # SQL exports
│   └── worksphere.sql        # DB Schema & Seed Data
├── assets/                   # Static files (CSS, JS, Images)
├── includes/                 # Reusable UI components (header, footer, sidebar)
├── auth/                     # Login and Logout processing
├── admin/                    # Admin-specific pages & workflows
├── employee/                 # Employee-specific portal pages
└── employees/                # Shared Employee CRUD scripts
```

## 🛡️ Security Measures
- Complete removal of hardcoded admin passwords (all passwords hashed).
- Prepared statements used for all SQL queries to prevent SQL Injection.
- Session-based authorization checks on all protected routes.
