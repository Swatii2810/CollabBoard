import bcrypt from "bcrypt"
import { PrismaClient } from "@prisma/client"
import jwt from "jsonwebtoken"
import dotenv from "dotenv"

dotenv.config()
const prisma = new PrismaClient()

function getDatabaseErrorMessage(error, action) {
  const message = error?.message || ""

  if (message.includes("Environment variable not found: DATABASE_URL")) {
    return `Database is not configured. Set DATABASE_URL in backend/.env before ${action}.`
  }

  if (error?.code === "P1001" || message.includes("Can't reach database server")) {
    return `Cannot reach the database. Start PostgreSQL and run Prisma migrations before ${action}.`
  }

  return `${action[0].toUpperCase()}${action.slice(1)} error`
}

export class UserService {
  static async signup(data) {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email }
      })

      if (existingUser) {
        return { success: false, message: "User already exists" }
      }

      const hashedPassword = await bcrypt.hash(data.password, 10)
      const newUser = await prisma.user.create({
        data: { name: data.name, email: data.email, password: hashedPassword }
      })

      return {
        success: true,
        message: "Signup successful",
        data: { id: newUser.id, name: newUser.name, email: newUser.email }
      }
    } catch (error) {
      const err = error
      return {
        success: false,
        message: getDatabaseErrorMessage(err, "signup"),
        error: err.message
      }
    }
  }

  static async login(data) {
    try {
      const user = await prisma.user.findUnique({
        where: { email: data.email }
      })
      if (!user)
        return {
          success: false,
          message: "User does not exists.Sign Up first."
        }

      const isPasswordValid = await bcrypt.compare(data.password, user.password)
      if (!isPasswordValid)
        return { success: false, message: "Invalid email or password" }

      const token = jwt.sign({ userId: user.id }, process.env.USER_JWT_SECRET, {
        expiresIn: "24h"
      })

      return {
        success: true,
        message: "Login successful",
        data: {
          token,
          user: { id: user.id, name: user.name, email: user.email }
        }
      }
    } catch (error) {
      const err = error
      return {
        success: false,
        message: getDatabaseErrorMessage(err, "login"),
        error: err.message
      }
    }
  }

  static async getRooms(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          rooms: {
            where: { isDeleted: false },
            omit: { isDeleted: true, adminId: true }
          }
        }
      })
      if (!user) return { success: false, message: "User not found" }

      return {
        success: true,
        message: "Rooms fetched successfully",
        data: { rooms: user.rooms }
      }
    } catch (error) {
      const err = error
      return {
        success: false,
        message: "Error fetching rooms",
        error: err.message
      }
    }
  }
}
