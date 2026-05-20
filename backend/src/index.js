import { createServer } from "http"
import { createApp } from "./app.js"
import { initWebSocket } from "./wsHandler.js"

const PORT = parseInt(process.env.PORT ?? "5000", 10)
const app = createApp()
const server = createServer(app)

initWebSocket(server)

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`)
})
