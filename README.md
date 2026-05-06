# ResearchBot Backend — UNITEC
**Node.js + Express + MongoDB**

---

## 📁 Project Structure

```
researchbot-backend/
├── server.js                 # Express app entry point
├── package.json
├── .env.example              # Copy to .env and fill in values
├── api.js                    # Frontend API service (copy next to index.html)
│
├── config/
│   ├── db.js                 # MongoDB/Mongoose connection
│   └── seed.js               # Database seeder (demo data)
│
├── models/
│   ├── User.js               # User schema (student/advisor/admin)
│   ├── Topic.js              # Research topic + validation result
│   ├── Article.js            # Scopus article knowledge base
│   └── ChatMessage.js        # Chat history
│
├── controllers/
│   ├── authController.js     # Register, login, profile
│   ├── topicController.js    # CRUD + WIT.AI classifier
│   ├── articleController.js  # Article CRUD
│   └── chatController.js     # Chat send + history
│
├── routes/
│   ├── auth.js
│   ├── topics.js
│   ├── articles.js
│   └── chat.js
│
└── middleware/
    ├── auth.js               # JWT protect + role restrict
    └── errorHandler.js       # Global error + asyncHandler
```

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js** ≥ 18
- **MongoDB** running locally OR a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 2. Install dependencies
```bash
cd researchbot-backend
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env — set MONGO_URI, JWT_SECRET, PORT
```

**.env for local MongoDB:**
```
MONGO_URI=mongodb://127.0.0.1:27017/researchbot
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_ORIGIN=http://localhost:3000
NODE_ENV=development
```

**.env for MongoDB Atlas:**
```
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/researchbot
```

### 4. Seed the database (demo users + articles)
```bash
npm run seed
```

Output:
```
✅  Connected to MongoDB
🗑️   Cleared existing data
📚  Inserted 20 Scopus articles
👥  Inserted 3 users
📝  Inserted 6 demo topics
🎉  Seed complete!
─────────────────────────────────────────────
Login credentials:
  student  20211234@unitec.edu / student123
  advisor  advisor@unitec.edu / advisor123
  admin    admin@unitec.edu / admin123
```

### 5. Start the server
```bash
# Development (auto-restart on save)
npm run dev

# Production
npm start
```

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login → returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user profile |
| PATCH | `/api/auth/me` | ✅ | Update profile fields |
| PATCH | `/api/auth/change-password` | ✅ | Change password |

### Topics
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/topics` | ✅ | List user's topics |
| POST | `/api/topics` | ✅ | Validate + save new topic |
| GET | `/api/topics/stats` | ✅ | CR/SR/NR counts |
| GET | `/api/topics/validate?q=keyword` | ✅ | Quick validation (no save) |
| GET | `/api/topics/:id` | ✅ | Get single topic |
| PATCH | `/api/topics/:id` | ✅ | Update topic notes |
| DELETE | `/api/topics/:id` | ✅ | Delete topic |

### Articles (Scopus KB)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/articles?q=&topic=&year=&page=&limit=` | ✅ | Search articles |
| GET | `/api/articles/:id` | ✅ | Single article |
| POST | `/api/articles` | 🔐 Admin | Add article |
| PATCH | `/api/articles/:id` | 🔐 Admin | Update article |
| DELETE | `/api/articles/:id` | 🔐 Admin | Remove article |

### Chat
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/chat/send` | ✅ | Send message → get bot reply |
| GET | `/api/chat/history` | ✅ | Get message history |
| DELETE | `/api/chat/history` | ✅ | Clear history |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server + DB status |

---

## 🔗 Frontend Integration

Copy `api.js` next to your `index.html`, then use it in your script:

```html
<script type="module">
  import { login, getTopics, createTopic, sendChatMessage } from './api.js';

  // Login
  const { user, token } = await login('20211234@unitec.edu', 'student123');

  // Validate & save a topic
  const { topic } = await createTopic('machine learning classification');
  console.log(topic.status);      // "cr"
  console.log(topic.confidence);  // 94

  // Send chat message
  const { botMessage } = await sendChatMessage('IoT sensor fusion');
  console.log(botMessage.text);   // "✅ Completely Recommended..."

  // Get articles
  const { articles } = await getArticles({ q: 'neural network', limit: 10 });
</script>
```

---

## 🔐 Authentication Flow

```
1. POST /api/auth/login  →  { token: "eyJ..." }
2. Store token in localStorage (api.js handles this automatically)
3. Every subsequent request: Authorization: Bearer <token>
4. Token expires in 7 days (configurable via JWT_EXPIRES_IN)
```

---

## 🗄️ MongoDB Collections

| Collection | Documents | Description |
|------------|-----------|-------------|
| `users` | student, advisor, admin | Hashed passwords, roles |
| `topics` | per user | Name, status (cr/sr/nr), confidence, timestamps |
| `articles` | 20 (expandable to 50+) | Scopus KB, full-text indexed |
| `chatmessages` | per session | User + bot messages, validation metadata |

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^4.18 | HTTP framework |
| mongoose | ^8.2 | MongoDB ODM |
| bcryptjs | ^2.4 | Password hashing |
| jsonwebtoken | ^9.0 | JWT auth |
| cors | ^2.8 | Cross-origin requests |
| morgan | ^1.10 | HTTP logging |
| express-rate-limit | ^7.2 | Rate limiting |
| dotenv | ^16.4 | Environment config |
| nodemon | ^3.1 | Dev auto-restart |
