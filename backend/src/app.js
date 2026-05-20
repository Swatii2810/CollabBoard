import cors from "cors"
import express from "express"
import { rateLimit } from "express-rate-limit"
import morgan from "morgan"
import path from "path"
import { createStream } from "rotating-file-stream"
import { fileURLToPath } from "url"
import roomRoutes from "./routes/roomRoutes.js"
import userRoutes from "./routes/userRoutes.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const allowedOrigins = [
  "https://excali-sketch-frontend.vercel.app",
  "https://www.excali-sketch1.shop",
  "https://excali-sketch1.shop",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
]

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-8",
  legacyHeaders: false
})

export function createApp() {
  const app = express()
  const logDir = path.join(__dirname, "logs")
  const logStream = createStream("requestLogs.log", {
    interval: "1d",
    path: logDir
  })

  app.set("trust proxy", 1)

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true)
          return
        }
        callback(new Error("Not allowed by CORS"))
      }
    })
  )
  app.use(limiter)
  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("common", { stream: logStream }))
  }
  app.use(express.json({ limit: "1mb" }))

  app.get("/", (req, res) => {
    res.status(200).json({ msg: "hello there" })
  })

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" })
  })

  app.use("/user", userRoutes)
  app.use("/room", roomRoutes)

  app.use((err, req, res, next) => {
    if (res.headersSent) {
      next(err)
      return
    }

    res.status(500).json({
      success: false,
      message: err?.message || "Server error"
    })
  })

  return app
}
