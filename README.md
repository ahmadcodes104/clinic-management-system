# 🏥 Clinic Booking & Management System

A full-stack web application for booking clinic appointments online. Patients can browse doctors and book available time slots, doctors manage their schedules and appointments, and admins manage doctors and oversee the whole clinic. Each role has its own dashboard.

*Group project, built with [Zainab Bibi](https://github.com/codewithzainii).*

---

## ✨ Features

**Patients**
- Sign up and log in securely
- Browse doctors and view detailed doctor profiles
- Book appointments in available time slots
- Track appointments from a personal dashboard

**Doctors**
- Dedicated doctor dashboard
- View and manage booked appointments and time slots

**Admins**
- Admin dashboard to manage doctors and appointments
- Upload doctor profile images

**Under the hood**
- **JWT authentication** with passwords hashed using bcrypt
- **Role-based access control** (patient / doctor / admin) through custom middleware
- **Request validation** with express-validator
- **Image uploads** with Multer
- Centralised error-handling middleware
- REST API tested with **Postman**

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth & Security | JSON Web Tokens (JWT), bcryptjs |
| Other | Multer, express-validator, dotenv, CORS |

---

## 🏗️ Architecture

The backend follows an **MVC-style structure**:

```
client/                     # Frontend (HTML, CSS, JS)
├── index.html, doctors.html, doctor-profile.html, about.html
├── login.html, signup.html
├── patient-dashboard.html, doctor-dashboard.html, admin-dashboard.html
├── css/
└── js/                     # auth, booking, dashboards, doctor listing

server/                     # Backend REST API
├── config/db.js            # MongoDB connection
├── models/                 # User, Doctor, Appointment, Slot
├── controllers/            # Auth, doctor and appointment logic
├── routes/                 # API routes
├── middleware/             # Auth (JWT), roles, uploads, error handling
├── validators/             # Input validation rules
├── utils/                  # Token generation, email helper
├── uploads/                # Doctor profile images
├── seed.js                 # Adds sample doctors to the database
└── server.js               # App entry point
```

---

## 🚀 How to Run

**Requirements:** Node.js and a MongoDB database (local, or a free MongoDB Atlas cluster)

**1. Clone the repository**
```bash
git clone https://github.com/ahmadcodes104/clinic-management-system.git
cd clinic-management-system/server
```

**2. Install dependencies**
```bash
npm install
```

**3. Set up environment variables**

Copy `.env.example` to `.env` inside the `server` folder and fill in your own values:
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
```

**4. (Optional) Add sample doctors**
```bash
node seed.js
```
Sample doctor accounts use the demo password `doctor123`.

**5. Start the server**
```bash
npm run dev     # with auto-restart (nodemon)
# or
npm start
```
The API runs at `http://localhost:5000`.

**6. Open the frontend**

Open `client/index.html` with the **Live Server** extension in VS Code, or any static file server.

---

## 🔮 Future Improvements

- Email notifications for booking confirmations and reminders
- Online payments for consultations
- Deploy the backend (e.g. Render) and frontend (e.g. Netlify / GitHub Pages)

---

## 👤 Author

**Ahmad Mustafa Kiani**, BS Artificial Intelligence, Barani Institute of IT
[LinkedIn](https://www.linkedin.com/in/ahmad-mustafa-kiani-5787b9436) · [GitHub](https://github.com/ahmadcodes104)
