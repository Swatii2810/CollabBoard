
<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=32&pause=1000&color=6366F1&center=true&vCenter=true&random=false&width=600&lines=CollabBoard+%E2%9C%8F%EF%B8%8F;Real-Time+Collaborative+Whiteboard;Draw+Together%2C+Live." alt="CollabBoard Typing SVG" />

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=socketdotio&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white" />
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions&logoColor=white" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen?style=flat-square" />
  <img src="https://img.shields.io/badge/Status-Active-success?style=flat-square" />
</p>

<br/>

> **CollabBoard** is a full-stack real-time collaborative whiteboard.  
> Sign up · Create a room · Draw shapes · See everyone's changes live.

<br/>

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Auth** | Secure signup and login with JWT plus bcrypt password hashing |
| 🏠 **Rooms** | Create named rooms, join by slug, and soft-delete rooms |
| 🎨 **Canvas Drawing** | Select, rectangle, diamond, ellipse, arrow, line, pencil, text, and eraser tools |
| ⚡ **Real-Time Sync** | WebSocket broadcasting keeps canvases in the same room synchronized |
| 💾 **Persistence** | Canvas state is saved in PostgreSQL and restored when a room loads |
| 🛡️ **Authorization** | Only the room admin can delete their room |
| ✅ **Input Validation** | Zod schemas validate user and room API payloads |
| 🚀 **CI Pipeline** | GitHub Actions runs backend tests, frontend linting, and frontend builds |

---

## 🖼️ Architecture Overview

```text
Browser (React + Vite @ :5173)
        │
        ├── HTTP (axios) ───────────────────────────────► Express API @ :5001
        │                                                        │
        │                                                        ├── Prisma ORM
        │                                                        │
        └── WebSocket (ws) ─────────────────────────────► Same HTTP server
                                                                 │
                                                                 ▼
                                                          PostgreSQL @ :5432
```

**Two communication channels, each built for its job:**

- **REST** → Authentication, room management, and saved canvas state loading
- **WebSocket** → Live drawing updates through a persistent connection

---

## 🗂️ Project Structure

```text
CollabBoard/
├── frontend/                         # React + Vite app
│   └── src/
│       ├── App.jsx                   # Route definitions
│       ├── auth/                     # Sign in and sign up screens
│       ├── components/               # ExcaliSketch, Canvas, Toolbar, dialogs, UI primitives
│       ├── dashboard/                # Room dashboard
│       ├── home/                     # Landing page
│       ├── hooks/useSocket.js        # WebSocket connection/auth/join flow
│       ├── lib/auth.js               # Zustand auth store
│       ├── models/                   # TypeScript shape and WebSocket types
│       └── utils/                    # Canvas drawing and shape utilities
│
├── backend/                          # Node.js + Express API
│   ├── prisma/
│   │   ├── schema.prisma             # Prisma schema
│   │   └── migrations/               # Database migrations
│   ├── test/                         # Backend tests
│   └── src/
│       ├── app.js                    # Express app setup, CORS, rate limit, routes
│       ├── index.js                  # HTTP server entry point
│       ├── controllers/              # UserController and RoomController
│       ├── middlewares/              # Auth and validation middleware
│       ├── routes/                   # userRoutes and roomRoutes
│       ├── schema/                   # Zod validation schemas
│       ├── services/                 # UserService and RoomService
│       └── wsHandler.js              # WebSocket authentication and room broadcasting
│
├── docker-compose.yml                # Local PostgreSQL setup
├── package.json                      # Root scripts
└── .github/workflows/ci.yml          # GitHub Actions CI
```

---

## 🗄️ Database Schema

```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  chats     Chat[]
  rooms     Room[]
  createdAt DateTime @default(now())
}

model Room {
  id        Int        @id @default(autoincrement())
  slug      String     @unique
  createdAt DateTime   @default(now())
  adminId   String
  admin     User       @relation(fields: [adminId], references: [id])
  chats     Chat[]
  isDeleted Boolean    @default(false)
  RoomState RoomState?
}

model Chat {
  id      Int    @id @default(autoincrement())
  message String
  userId  String
  roomId  Int
  room    Room   @relation(fields: [roomId], references: [id])
  user    User   @relation(fields: [userId], references: [id])
}

model RoomState {
  id     String   @id @default(uuid())
  roomId Int      @unique
  room   Room     @relation(fields: [roomId], references: [id], onDelete: Cascade)
  shapes String[]
}
```

`RoomState.shapes` stores JSON-serialized shape objects. The `Chat` model exists in the schema, but the current app flow focuses on whiteboard state rather than room chat UI.

---

## 🔄 Core User Flows

<details>
<summary><b>🔑 Sign Up / Login</b></summary>

```text
Signup → Zod validates input → bcrypt hashes password → Prisma creates User
Login  → bcrypt.compare()    → JWT signed             → token stored in Zustand
```

Protected REST routes send `Authorization: Bearer <token>` and are verified by `authMiddleware.js`.
</details>

<details>
<summary><b>🏠 Room Management</b></summary>

```text
Create Room → POST /room/create       → authMiddleware → Prisma creates Room
Join Room   → POST /room/join/:slug   → returns room id and slug → navigate to /canvas/:roomId
Delete Room → DELETE /room/:roomId    → checks adminId → soft delete
```
</details>

<details>
<summary><b>🎨 Real-Time Drawing</b></summary>

```text
WebSocket opens
  → client sends { type: "auth", token }
  → backend verifies JWT
  → client sends { type: "join_room", roomId }
  → user draws or edits shapes
  → local canvas updates immediately
  → client sends shape snapshot to backend
  → backend broadcasts to other sockets in the same room
  → when db=true, backend upserts RoomState in PostgreSQL
```
</details>

---

## 🛠️ Tech Stack

### Frontend

| Technology | Role |
|---|---|
| **React** | Component-based UI |
| **Vite** | Development server and production build tooling |
| **React Router** | Client-side routing |
| **Zustand** | Lightweight auth state store |
| **Axios** | REST API client |
| **Canvas API** | Native drawing surface |
| **Tailwind CSS** | Utility-first styling |
| **Radix UI** | Accessible UI primitives |

### Backend

| Technology | Role |
|---|---|
| **Node.js + Express** | REST API server |
| **ws** | WebSocket server |
| **Prisma** | ORM and database migrations |
| **PostgreSQL** | Relational database |
| **JWT** | Stateless authentication |
| **bcrypt** | Password hashing |
| **Zod** | Input validation |
| **Docker Compose** | Local PostgreSQL container |
| **GitHub Actions** | CI for tests, linting, and builds |

---

## 🚀 Getting Started

### Prerequisites

- Node.js `>=20.19.0` or `>=22.12.0`
- Docker Desktop, for local PostgreSQL
- Git

### 1 · Clone the repository

```bash
git clone https://github.com/Swatii2810/CollabBoard.git

cd collabboard
```

### 2 · Install all dependencies

```bash
npm run install:all
```

### 3 · Configure environment variables

Create `backend/.env` from `backend/.env.example`:

```bash
cp backend/.env.example backend/.env
```

Expected local values:

```env
DATABASE_URL="postgresql://collabboard:collabboard@localhost:5432/collabboard?schema=public"
USER_JWT_SECRET="replace-with-a-long-random-secret"
PORT=5001
```

### 4 · Start PostgreSQL

```bash
npm run db:up
```

### 5 · Apply Prisma migrations

```bash
npm run db:migrate
```

### 6 · Start the app

Run these in separate terminals:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

The backend runs at **http://localhost:5001** and the frontend runs at **http://127.0.0.1:5173**.

---

## 🧪 Running Checks

```bash
npm run verify
```

This runs frontend linting, backend tests, and the frontend production build. CI runs the same core checks on pull requests and on pushes to `main` or `master`.

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/user/signup` | ❌ | Register a new user |
| `POST` | `/user/login` | ❌ | Login and receive a JWT |
| `GET` | `/user/rooms` | ✅ | List rooms for the current user |
| `POST` | `/room/create` | ✅ | Create a room with a slug |
| `POST` | `/room/join/:slug` | ✅ | Join a room by slug and receive its id |
| `GET` | `/room/:roomId` | ✅ | Fetch saved canvas state for a room |
| `DELETE` | `/room/:roomId` | ✅ Admin only | Soft-delete a room |

### WebSocket Messages

The first message after opening the socket must authenticate the connection:

```json
{ "type": "auth", "token": "<jwt>" }
```

After authentication, join a room:

```json
{ "type": "join_room", "roomId": 42 }
```

Send canvas updates:

```json
{
  "type": "message",
  "roomId": 42,
  "message": "[{\"id\":1,\"type\":\"rectangle\"}]",
  "db": false
}
```

Leave the current room:

```json
{ "type": "leave_room" }
```

Setting `"db": true` saves the current canvas snapshot to PostgreSQL.

---

## 🎨 Drawing Tools

| Tool | Description |
|---|---|
| Cursor | Select, move, resize, rotate, and edit shapes |
| Rectangle | Click and drag to draw rectangles |
| Diamond | Click and drag to draw diamonds |
| Ellipse | Click and drag to draw ellipses |
| Arrow | Draw arrowed lines |
| Line | Draw straight or bendable lines |
| Pencil | Freehand drawing |
| Text | Place text on the canvas |
| Eraser | Remove shapes |

---

## 🔮 Planned Improvements

- [ ] Live collaborator cursors
- [ ] Undo / redo history
- [ ] Operation-based sync instead of full snapshots
- [ ] Export canvas to PNG, SVG, or PDF
- [ ] HTTP-only cookie auth
- [ ] Full TypeScript migration
- [ ] Conflict resolution for concurrent edits
- [ ] Room chat UI

---

## 🧠 Mental Model

Think of CollabBoard like a classroom whiteboard:

| Layer | Analogy |
|---|---|
| React frontend | The classroom screen |
| Express backend | The teacher managing rules |
| PostgreSQL | The notebook where everything is saved |
| JWT | The student ID card |
| WebSocket | The live microphone system |
| Prisma | The assistant writing into the notebook correctly |
| Zod | The security guard checking forms |
| Canvas | The actual whiteboard surface |

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome.

1. Fork the repo
2. Create your branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "Add amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a pull request
