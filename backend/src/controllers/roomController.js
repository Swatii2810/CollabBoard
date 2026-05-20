import { roomServices } from "../services/roomService.js"
export class roomControler {
  static async create(req, res) {
    try {
      if (!req.user?.userId) {
        res.status(401).json({ success: false, message: "Unauthorized" })
        return
      }
      const data = { slug: req.body.slug, userId: req.user.userId }

      const room = await roomServices.create(data)
      res.status(201).json({
        success: true,
        message: `Room created successfully ${room.id}`,
        room
      })
    } catch (e) {
      const status = e?.code === "P2002" ? 409 : 400
      res.status(status).json({
        success: false,
        message: e?.code === "P2002" ? "Room already exists" : e.message
      })
    }
  }

  static async join(req, res) {
    try {
      const data = { slug: req.params.slug }
      const room = await roomServices.join(data)
      res.status(200).json({
        success: true,
        message: `Room joined successfully ${room.id}`,
        room: { id: room.id, slug: room.slug }
      })
    } catch (e) {
      if (e instanceof Error) {
        res.status(400).json({ error: e.message })
      } else {
        res.status(400).json({ error: "An unknown error occurred" })
      }
    }
  }
  static async getChats(req, res) {
    try {
      const data = { roomId: req.params.roomId }
      const chats = await roomServices.getChats(data)

      if (chats.msg === "Room not Found") {
        res.status(404).json({ error: "Room not Found" })
        return
      }
      res.status(200).json(chats.chats)
    } catch (e) {
      res.status(500).json({ success: false, message: e.message })
    }
  }
  static async delete(req, res) {
    try {
      const data = {
        roomId: req.params.roomId,
        adminId: req.user?.userId
      }
      const response = await roomServices.delete(data)
      if (response.msg === "Room not found ") {
        res.status(404).json(response)
        return
      }
      res.status(200).json(response)
    } catch (e) {
      res.status(500).json({ success: false, message: e.message })
    }
  }
}
