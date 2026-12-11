import { getCurrentUser } from "@/lib/firebase/auth"
import { firebaseEnabled } from "@/lib/firebase/firebase"

const MAX_SIDE = 1280

// Reduz a fotografia antes de a enviar: menos dados móveis e respostas mais rápidas.
async function resizeImage(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85)
  return dataUrl.slice(dataUrl.indexOf(",") + 1)
}

export async function analyzeMealPhoto(file, note = "") {
  const endpoint = import.meta.env.VITE_MEAL_ANALYSIS_API_URL || "/api/analyze-meal"
  const image = await resizeImage(file)
  const headers = { "Content-Type": "application/json" }

  if (firebaseEnabled) {
    const user = await getCurrentUser()
    headers.Authorization = `Bearer ${await user.getIdToken()}`
  }

  let response
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({ image, mediaType: "image/jpeg", note }),
    })
  } catch {
    throw new Error("Sem ligação ao serviço de análise. Confirma que o servidor está a correr (npm run server).")
  }

  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error ?? "O serviço de análise não está disponível. Confirma que o servidor está a correr (npm run server).")
  }
  return data
}
