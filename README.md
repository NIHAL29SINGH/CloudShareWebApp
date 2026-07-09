# ☁️ CloudShare Web App

<div align="center">

# CloudShare Web App

**A secure, modern, full-stack cloud storage platform inspired by Google Drive**

![Java](https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?style=for-the-badge&logo=springboot)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker)

</div>

---

## 📖 Overview

CloudShare Web App is a production-style cloud storage application that enables users to securely upload, manage, download, and share files through a modern web interface.

The project follows a full-stack architecture using **React + Vite** on the frontend and **Spring Boot** on the backend. Authentication is handled using **Clerk**, while **MongoDB** stores application data. A **Razorpay** integration provides credit purchasing and payment verification.

---

# ✨ Key Features

- 🔐 Clerk Authentication
- 🛡️ Spring Security & JWT protected APIs
- ☁️ Secure cloud file upload/download
- 📁 Personal dashboard for managing files
- 🔗 Public file sharing
- 💳 Razorpay credit purchasing
- 📜 Transaction history
- 📱 Responsive UI
- 🐳 Docker support
- ⚡ RESTful API architecture

---

# 🛠️ Technology Stack

## Frontend

- React 18
- JavaScript (ES6+)
- Vite
- Tailwind CSS
- React Router v7
- Axios
- Clerk
- React Hot Toast
- Lucide React

## Backend

- Java 21
- Spring Boot 3.5
- Spring Security
- JWT
- MongoDB
- Maven
- Docker

---

# 🏗️ Architecture

```text
React + Vite
      │
 REST APIs
      │
Spring Boot
      │
 ├── Clerk Authentication
 ├── MongoDB
 └── Razorpay
```

---

# 📂 Project Structure

```text
CloudShareWebApp
│
├── frontend
│   ├── src
│   │   ├── assets
│   │   ├── components
│   │   ├── context
│   │   ├── pages
│   │   ├── services
│   │   └── utils
│   ├── public
│   └── package.json
│
├── backend
│   ├── src/main/java
│   │   ├── config
│   │   ├── controller
│   │   ├── document
│   │   ├── dto
│   │   ├── repository
│   │   ├── security
│   │   └── service
│   ├── src/main/resources
│   ├── Dockerfile
│   └── pom.xml
│
└── README.md
```

---

# 🚀 Getting Started

## Clone

```bash
git clone https://github.com/NIHAL29SINGH/CloudShareWebApp.git
cd CloudShareWebApp
```

## Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Runs on:

```
http://localhost:8080
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on:

```
http://localhost:5173
```

---

# 🔑 Environment Variables

Backend:

```properties
MONGODB_URI=
CLERK_SECRET_KEY=
CLERK_PUBLISHABLE_KEY=
JWT_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_SECRET=
FRONTEND_URL=
```

Frontend:

```env
VITE_API_BASE_URL=
VITE_CLERK_PUBLISHABLE_KEY=
```

---

# 📡 Modules

### Frontend

- Landing Page
- Dashboard
- Upload Files
- My Files
- Shared Files
- Subscription
- Transactions

### Backend

- Authentication
- File Management
- Credits
- Payments
- Profile
- Transactions
- Webhooks

---

# 🔒 Security

- Clerk Authentication
- Spring Security
- JWT Validation
- Protected REST APIs
- Secure payment verification

---

# 💳 Payment Flow

```text
User
 ↓
Buy Credits
 ↓
Razorpay
 ↓
Verify Payment
 ↓
Credits Updated
```

---

## 📸 Screenshots

### Homepage
![Homepage](screenshots/homepage.png)

### Login Page
![Login Page](screenshots/loginpage.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Pricing Page
![Pricing](screenshots/pricing.png)

### Payment Page
![Payment Page](screenshots/paymentpage.png)

### Payment Success
![Payment Success](screenshots/paymentsuccess.png)

### Share Link
![Share Link](screenshots/sharelink.png)

---

# 🐳 Docker

```bash
docker build -t cloudshare-backend .
docker run -p 8080:8080 cloudshare-backend
```

---

# 🗺️ Roadmap

- Folder management
- Drag & drop upload
- File preview
- Version history
- Recycle Bin
- AWS S3 integration
- Email notifications
- Dark mode

---

# 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push your branch
5. Open a Pull Request

---

# 👨‍💻 Author

**Nihal Singh**

Backend Developer | Java | Spring Boot | React

GitHub: https://github.com/NIHAL29SINGH

---

# ⭐ Support

If you like this project, please give it a ⭐ on GitHub.

---

# 📄 License

This project is licensed under the MIT License.
