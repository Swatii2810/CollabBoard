import { PrismaClient } from "@prisma/client"
const prisma = new PrismaClient()

export class roomServices {
  static async create(data) {
    const room = await prisma.room.create({
      data: {
        slug: data.slug.trim(),
        adminId: data.userId
      }
    })

    return room
  }

  static async join(data) {
    const room = await prisma.room.findFirst({
      where: { slug: data.slug.trim(), isDeleted: false }
    })
    if (!room) {
      throw new Error("Room not found")
    }

    return room
  }
  static async getChats(data) {
    const roomDetails = await prisma.room.findFirst({
      where: { id: data.roomId, isDeleted: false }
    })
    if (!roomDetails) {
      return { msg: "Room not Found" }
    }
    const chats = await prisma.roomState.findFirst({
      where: { roomId: data.roomId }
    })
    return { chats: chats?.shapes ?? [], msg: "Shapes found" }
  }
  static async delete(data) {
    try {
      const res = await prisma.room.updateMany({
        where: {
          id: data.roomId,
          adminId: data.adminId,
          isDeleted: false
        },
        data: {
          isDeleted: true
        }
      })

      if (res.count === 0) {
        return { msg: "Room not found " }
      }
      return { success: true, msg: "Room deleted successfully" }
    } catch (error) {
      if (error.code === "P2025") {
        return { msg: "Room not found " }
      }
      throw error
    }
  }
}
