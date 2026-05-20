import z from "zod"

export const createRoomSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(50)
})

export const roomSlugSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(50)
})

export const roomIdSchema = z.object({
  roomId: z.coerce.number().int().positive("Invalid room Id")
})
