# 🎉 EventFlow

EventFlow is a full-stack event management platform designed for colleges and universities. It enables students to discover and register for events, organizers to create and manage events, and administrators to oversee the entire platform through a centralized dashboard.

Built with **Next.js**, **Node.js**, **Express.js**, and **MongoDB**, EventFlow provides a modern, secure, and responsive event management experience.

---

## 🚀 Features

### 👨‍🎓 Student
- User registration and login
- Browse upcoming events
- View event details
- Register for events
- View registered events
- Responsive dashboard

### 🧑‍💼 Organizer
- Secure authentication
- Create and publish events
- Upload event banners
- Edit and delete events
- Manage created events

### 👨‍💻 Admin
- Admin dashboard
- Manage users
- Manage organizers
- View all events
- Platform monitoring

---

## 🛠 Tech Stack

### Frontend
- Next.js
- React.js
- TypeScript
- Tailwind CSS
- Axios
- Lucide Icons

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt.js
- Multer

### Database
- MongoDB Atlas

### Deployment
- Frontend: Vercel
- Backend: Render

---

## 📂 Project Structure

```
EventFlow
│
├── frontend
│   ├── app
│   ├── components
│   ├── lib
│   ├── public
│   └── package.json
│
├── backend
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── uploads
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation

### Clone the repository

```bash
git clone https://github.com/your-username/EventFlow.git
cd EventFlow
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:3000
```

Start the backend:

```bash
npm start
```

Backend runs on:

```
http://localhost:5000
```

---

## Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Run the frontend:

```bash
npm run dev
```

Frontend runs on:

```
http://localhost:3000
```

---

## Authentication

EventFlow supports role-based authentication.

- Student
- Organizer
- Admin

Authentication is implemented using **JWT (JSON Web Token)**.

---

## API Overview

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/events` | Get all events |
| POST | `/api/events` | Create event |
| PUT | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |

---

## Security Features

- JWT Authentication
- Password Hashing (bcrypt)
- Protected Routes
- Role-Based Authorization
- Input Validation
- Secure File Uploads

---

## Future Enhancements

- Email notifications
- QR Code event tickets
- Payment gateway integration
- Event reminders
- Search and filtering
- Event analytics
- Dark mode
- Real-time notifications

---

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push to your branch.
5. Open a Pull Request.

---

## License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Himanshu Chauhan**  
National Institute of Technology (NIT), Kurukshetra



---

⭐ If you found this project useful, please consider giving it a star on GitHub!
---

⭐ If you found this project useful, consider giving it a star on GitHub!
