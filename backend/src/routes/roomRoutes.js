import { Router } from "express"
import authMiddleware from "../middlewares/authMiddleware.js"
import { roomControler } from "../controllers/roomController.js"
import {
  createRoomSchema,
  roomIdSchema,
  roomSlugSchema
} from "../schema/roomSchema.js"
import { validateInput } from "../middlewares/validateInput.js"
const router = Router()

router.post(
  "/create",
  authMiddleware,
  validateInput(createRoomSchema, "body"),
  roomControler.create
)
router.post(
  "/join/:slug",
  authMiddleware,
  validateInput(roomSlugSchema, "params"),
  roomControler.join
)
router.get(
  "/:roomId",
  authMiddleware,
  validateInput(roomIdSchema, "params"),
  roomControler.getChats
)
router.delete(
  "/:roomId",
  authMiddleware,
  validateInput(roomIdSchema, "params"),
  roomControler.delete
)
export default router
