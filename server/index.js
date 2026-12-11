import { createServer } from "node:http"
import { createRemoteJWKSet, jwtVerify } from "jose"
import { MealAnalysisError, analyzeMealPhoto } from "./meal-analysis.js"

const PORT = Number(process.env.PORT) || 8787
const HOST = process.env.HOST || "127.0.0.1"
const MAX_BODY_BYTES = 8 * 1024 * 1024
const ALLOWED_MEDIA_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"])
const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID
const allowedOrigin = process.env.ALLOWED_ORIGIN

// Chaves públicas usadas pelo Firebase Auth para assinar os ID tokens.
const firebaseKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"))

async function verifyUser(request) {
  if (!projectId) return null
  const token = request.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
  if (!token) throw new MealAnalysisError("Sessão em falta. Abre a aplicação novamente.", 401)
  try {
    const { payload } = await jwtVerify(token, firebaseKeys, { issuer: `https://securetoken.google.com/${projectId}`, audience: projectId })
    return payload.sub
  } catch {
    throw new MealAnalysisError("Sessão inválida. Abre a aplicação novamente.", 401)
  }
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    request.on("data", (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new MealAnalysisError("A fotografia é demasiado grande.", 413))
        request.destroy()
        return
      }
      chunks.push(chunk)
    })
    request.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")))
      } catch {
        reject(new MealAnalysisError("Pedido inválido.", 400))
      }
    })
    request.on("error", reject)
  })
}

function send(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    ...(allowedOrigin ? { "Access-Control-Allow-Origin": allowedOrigin, "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" } : {}),
  })
  response.end(body === null ? undefined : JSON.stringify(body))
}

const server = createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    send(response, 204, null)
    return
  }
  if (request.method !== "POST" || request.url !== "/api/analyze-meal") return send(response, 404, { error: "Não encontrado." })

  try {
    await verifyUser(request)
    const body = await readJson(request)
    const mediaType = body.mediaType ?? "image/jpeg"
    if (typeof body.image !== "string" || !body.image || !ALLOWED_MEDIA_TYPES.has(mediaType)) {
      throw new MealAnalysisError("Envia uma fotografia JPEG, PNG, WebP ou GIF.", 400)
    }
    const note = typeof body.note === "string" ? body.note.slice(0, 300) : ""
    const result = await analyzeMealPhoto({ imageBase64: body.image, mediaType, note })
    send(response, 200, result)
  } catch (error) {
    if (error instanceof MealAnalysisError) return send(response, error.status, { error: error.message })
    console.error(error)
    send(response, 500, { error: "Erro inesperado na análise." })
  }
})

if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
  console.warn("Aviso: ANTHROPIC_API_KEY não está definida no .env — a análise vai falhar.")
}
if (!projectId) {
  console.warn("Aviso: sem projeto Firebase configurado, o servidor aceita pedidos sem sessão (usa apenas localmente).")
}

server.listen(PORT, HOST, () => {
  console.log(`Servidor de análise de refeições em http://${HOST}:${PORT}/api/analyze-meal`)
})
