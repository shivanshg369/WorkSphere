<div align="center">
  <h1>🌐 WorkSphere</h1>
  <p><strong>An Enterprise-Grade Employee Management & HR Platform</strong></p>

  <!-- Badges -->
  <p>
    <img src="https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/Node.js-18.x-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="License" />
  </p>
</div>

---

## 📖 Overview

**WorkSphere** is a comprehensive, full-stack Human Resources and Employee Management solution designed to streamline enterprise administrative workflows. By centralizing core HR operations—ranging from attendance tracking and leave requests to automated payroll calculation—WorkSphere eliminates data fragmentation and manual overhead. 

Built with scalability in mind on the **MERN** stack (MongoDB, Express, React, Node.js), it features robust Role-Based Access Control (RBAC), secure JWT authentication, and a responsive, modern interface powered by Tailwind CSS.

---

## ✨ Features

### 🔐 Security & Access
* **Role-Based Access Control (RBAC):** Strict boundaries across Super Admin, HR Manager, and Employee roles.
* **JWT Authentication:** Secure API endpoints with stateless JSON Web Tokens and BCrypt password hashing.

### 👥 Human Resources Management
* **Employee Directory:** Full CRUD operations with advanced search, filtering, and pagination.
* **Department Organization:** Group employees into distinct departments and track internal metrics.

### ⏰ Time & Attendance
* **Automated Check-in/Check-out:** Real-time attendance logging with late-arrival and half-day detection.
* **Leave Workflows:** Employees can request time off, which HR can seamlessly approve or reject.

### 💰 Payroll & Financials
* **Dynamic Salary Calculations:** Automated deduction, allowance, and bonus logic before database persistence.
* **PDF Payslips:** Instantly generate and download professional PDF payslips via server-side rendering (PDFKit).

### 📈 Analytics & Communication
* **Visual Dashboards:** Chart.js integration providing key metrics (attendance rates, department distributions).
* **Company Announcements:** Broadcast critical updates and policies company-wide.
* **Data Export:** Export detailed employee records to CSV formats for external reporting.

---

## 🛠 Tech Stack

**Frontend (Client)**
* **Core:** React 18 (Vite)
* **Styling:** Tailwind CSS 3
* **Routing & State:** React Router DOM v6, React Context API
* **Forms & Validation:** React Hook Form
* **Data Visualization:** Chart.js / react-chartjs-2
* **HTTP Client:** Axios (with interceptors)

**Backend (Server)**
* **Runtime:** Node.js
* **Framework:** Express.js
* **Authentication:** JSON Web Tokens (JWT)
* **Asset Management:** Cloudinary
* **Document Generation:** PDFKit

**Database**
* **Primary Store:** MongoDB Atlas
* **ODM:** Mongoose (enforcing schemas and lifecycle hooks)

---

## 🚀 Live Demo

🔗 Deployed Link: https://your-app-name.onrender.com

> Try it live — no setup required

---

## 🏗 Architecture Diagram

```text
[ React Frontend (Vite) ] <--- HTTPS / REST ---> [ Express.js Backend API ]
      | (State & Routing)                                | (Controllers & Middleware)
      |                                                  |
      +--> [ Tailwind CSS ]                              +--> [ JWT Auth ]
      +--> [ Axios ]                                     +--> [ PDFKit ] (Payslip Gen)
                                                         +--> [ Cloudinary ] (Avatar CDN)
                                                         |
                                                         V
                                              [ MongoDB Atlas Cluster ]
                                              (Mongoose Schema & Hooks)
```

---

## 📂 Folder Structure

```text
workSphere/
├── client/                     # Frontend Application
│   ├── public/                 # Static assets
│   └── src/                    
│       ├── components/         # Reusable UI elements (Buttons, Tables, Modals)
│       ├── context/            # Global state (Auth, Theme)
│       ├── hooks/              # Custom React hooks
│       ├── layouts/            # Page wrappers (Sidebar/Navbar setup)
│       ├── pages/              # Route-level views (Login, EmployeeList)
│       └── services/           # Axios API wrappers
│
├── server/                     # Backend Application
│   ├── config/                 # Environment & DB initialization
│   ├── controllers/            # Route business logic (Payroll, Attendance)
│   ├── middleware/             # Request interceptors (Auth, RBAC checks)
│   ├── models/                 # Mongoose Data Schemas
│   ├── routes/                 # Express API routing
│   └── services/               # Utilities (PDF Generation, External APIs)
```

---

## 🚀 Installation & Setup

### Prerequisites
* **Node.js** (v18 or higher)
* **MongoDB Atlas** account (or local MongoDB instance)
* **Cloudinary** account (for image uploads)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/WorkSphere.git
cd WorkSphere
```

### 2. Backend Setup
```bash
cd server
npm install
npm run seed  # Generates the default Super Admin account
npm run dev   # Starts the Express server on port 5000
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd client
npm install
npm run dev   # Starts the Vite development server
```

---

## 🔐 Environment Variables

Create a `.env` file in the **`server`** directory based on the `.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/worksphere?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
```

Create a `.env` file in the **`client`** directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 📡 Core API Endpoints

### Authentication
* `POST /api/v1/auth/login` - Authenticate user & receive JWT
* `GET /api/v1/auth/me` - Get current logged-in user profile

### Employees & Departments
* `GET /api/v1/employees` - Retrieve all employees (Supports pagination & filtering)
* `POST /api/v1/employees` - Create a new employee record (Admin/HR only)
* `GET /api/v1/departments` - Retrieve all company departments

### Attendance & Payroll
* `POST /api/v1/attendance/check-in` - Log daily start time
* `POST /api/v1/payroll` - Generate monthly payroll record
* `GET /api/v1/payroll/:id/payslip` - Download generated PDF payslip

---

## ☁️ Deployment Guide

This project is optimized for deployment using **Render** (Backend) and **Vercel** (Frontend).

1. **MongoDB Atlas:** Ensure your database is hosted and your network access allows connections from anywhere (`0.0.0.0/0`).
2. **Backend (Render):** 
   - Connect your GitHub repository to a Render Web Service.
   - Set the root directory to `server`.
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add all Server Environment Variables to the Render dashboard.
3. **Frontend (Vercel):** 
   - Connect your repository to Vercel.
   - Set the root directory to `client`.
   - Ensure the `VITE_API_URL` points to your newly deployed Render backend URL.

---

## 🔮 Future Improvements

- [ ] **End-to-End (E2E) Testing:** Implement Cypress for automated user flow validation.
- [ ] **Real-Time Notifications:** Integrate WebSockets (Socket.io) for instant leave approval alerts.
- [ ] **Message Queuing:** Offload intensive I/O tasks like PDF generation to a Redis/BullMQ background worker to maximize event-loop performance.
- [ ] **Localization (i18n):** Add multi-language support for global enterprise deployments.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! 

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

<div align="center">
  <b>Built by a passionate software engineer focused on scalable architectures.</b><br>
  <i>Always open to discussing systems design, full-stack development, and tech opportunities!</i>
</div>
