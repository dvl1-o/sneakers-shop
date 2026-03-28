# 👟 Sneakers Shop

A full-stack e-commerce web application for sneakers, built from scratch.

## 🌐 Live Demo
[sneakers-shop on GitHub Pages](https://dvl1-o.github.io/sneakers-shop)

---

## 🛠️ Tech Stack

### Frontend
- HTML5
- CSS3 (CSS Variables, Flexbox, Grid, Animations)
- JavaScript (Vanilla JS, DOM manipulation, Fetch API)

### Backend
- Node.js
- Express.js
- MongoDB (local)
- Mongoose (ODM)
- JSON Web Token (JWT) — Authentication
- Bcrypt.js — Password hashing
- Dotenv — Environment variables
- CORS

---

## ✨ Features

- 🛒 Dynamic shopping cart (localStorage + server sync)
- ❤️ Wishlist / Favorites
- 🔍 Real-time search & category filters
- 🌙 Dark mode
- 🖼️ Product detail modal
- 🔔 Toast notifications
- 🔐 User authentication (Register / Login / JWT)
- 👑 Admin role (CRUD products)
- 📦 Order management

---

## 📁 Project Structure
```
sneakers-shop/
├── index.html
├── style.css
├── app.js
├── data.js
├── assets/
└── backend/
    ├── server.js
    ├── .env
    ├── models/
    │   ├── User.js
    │   ├── Product.js
    │   └── Order.js
    ├── routes/
    │   ├── auth.js
    │   ├── products.js
    │   ├── orders.js
    │   └── cart.js
    └── middleware/
        └── auth.js
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local)

### Installation

1. Clone the repository
```bash
git clone https://github.com/TON_USERNAME/sneakers-shop.git
cd sneakers-shop
```

2. Install backend dependencies
```bash
cd backend
npm install
```

3. Create `.env` file inside `backend/`
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sneakers-shop
JWT_SECRET=your_secret_key
```

4. Start the backend server
```bash
node server.js
```

5. Open `index.html` with Live Server in VS Code

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Create account | ❌ |
| POST | /api/auth/login | Login | ❌ |
| GET | /api/auth/me | Get profile | ✅ |
| GET | /api/products | Get all products | ❌ |
| GET | /api/products/:id | Get one product | ❌ |
| POST | /api/products | Create product | 👑 Admin |
| PUT | /api/products/:id | Update product | 👑 Admin |
| DELETE | /api/products/:id | Delete product | 👑 Admin |
| POST | /api/orders | Create order | ✅ |
| GET | /api/orders/my-orders | Get my orders | ✅ |
| GET | /api/orders | Get all orders | 👑 Admin |

---

## 👨‍💻 Author

**Mohamed Ali** — Software Engineering Student

---

## 📄 License
MIT
