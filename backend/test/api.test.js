import assert from "node:assert/strict"
import { describe, it } from "node:test"
import jwt from "jsonwebtoken"
import { createApp } from "../src/app.js"

process.env.USER_JWT_SECRET ||= "test-secret"

function listen(app) {
  return new Promise(resolve => {
    const server = app.listen(0, "127.0.0.1", () => {
      resolve(server)
    })
  })
}

async function request(server, path, options = {}) {
  const address = server.address()
  const response = await fetch(`http://127.0.0.1:${address.port}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  })
  const text = await response.text()

  return {
    status: response.status,
    body: text ? JSON.parse(text) : null
  }
}

describe("CollabBoard API", () => {
  it("responds to health checks", async () => {
    const server = await listen(createApp())
    try {
      const response = await request(server, "/health")

      assert.equal(response.status, 200)
      assert.deepEqual(response.body, { status: "ok" })
    } finally {
      server.close()
    }
  })

  it("validates signup payloads before hitting the database", async () => {
    const server = await listen(createApp())
    try {
      const response = await request(server, "/user/signup", {
        method: "POST",
        body: JSON.stringify({
          name: "",
          email: "not-an-email",
          password: "short"
        })
      })

      assert.equal(response.status, 400)
      assert.equal(response.body.success, false)
      assert.equal(response.body.errors[0].field, "name")
    } finally {
      server.close()
    }
  })

  it("rejects room APIs without auth", async () => {
    const server = await listen(createApp())
    try {
      const response = await request(server, "/room/create", {
        method: "POST",
        body: JSON.stringify({ slug: "demo-room" })
      })

      assert.equal(response.status, 401)
      assert.equal(response.body.error, "Access denied ,No token provided.")
    } finally {
      server.close()
    }
  })

  it("validates room create body after auth", async () => {
    const server = await listen(createApp())
    const token = jwt.sign({ userId: "user-1" }, process.env.USER_JWT_SECRET)

    try {
      const response = await request(server, "/room/create", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ slug: "" })
      })

      assert.equal(response.status, 400)
      assert.equal(response.body.success, false)
      assert.equal(response.body.errors[0].field, "slug")
    } finally {
      server.close()
    }
  })
})
