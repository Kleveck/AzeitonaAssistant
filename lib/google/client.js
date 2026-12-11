// Acesso ao Google Calendar a partir da app (sem servidor), com Google Identity Services.
// A autorização dura cerca de 1 hora; depois é preciso pedir outra (com um toque do utilizador).

const SCOPE = "https://www.googleapis.com/auth/calendar.events"
// Opcional: só serve para listar os calendários da conta (ver os de outras pessoas ou subscritos).
const LIST_SCOPE = "https://www.googleapis.com/auth/calendar.calendarlist.readonly"
const API = "https://www.googleapis.com/calendar/v3"

export const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ""
export const googleCalendarAvailable = Boolean(googleClientId)

let gisPromise = null

export function preloadGoogle() {
  if (!googleCalendarAvailable || typeof document === "undefined") return Promise.resolve()
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  gisPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = "https://accounts.google.com/gsi/client"
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      gisPromise = null
      reject(new Error("Não foi possível carregar o Google. Verifica a ligação."))
    }
    document.head.appendChild(script)
  })
  return gisPromise
}

export class GoogleAuthError extends Error {}

// Tem de ser chamado a partir de um toque (abre uma janela da Google).
export async function requestToken(loginHint = "") {
  await preloadGoogle()
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: googleClientId,
      scope: `${SCOPE} ${LIST_SCOPE}`,
      login_hint: loginHint || undefined,
      callback: (response) => {
        if (response.error) return reject(new Error("A Google não autorizou o acesso ao calendário."))
        if (!window.google.accounts.oauth2.hasGrantedAllScopes(response, SCOPE)) {
          return reject(new Error("É preciso autorizar o acesso aos eventos do calendário."))
        }
        resolve({ canListCalendars: window.google.accounts.oauth2.hasGrantedAllScopes(response, LIST_SCOPE), accessToken: response.access_token, expiresAt: Date.now() + (Number(response.expires_in || 3600) - 60) * 1000 })
      },
      error_callback: (error) => {
        const cancelled = error?.type === "popup_closed"
        reject(Object.assign(new Error(cancelled ? "" : "Não foi possível abrir a janela da Google. Permite pop-ups e tenta outra vez."), { cancelled }))
      },
    })
    client.requestAccessToken({ prompt: "" })
  })
}

export function revokeToken(accessToken) {
  try {
    window.google?.accounts?.oauth2?.revoke(accessToken, () => {})
  } catch {
  }
}

async function call(accessToken, path, { method = "GET", query, body } = {}) {
  const url = new URL(`${API}${path}`)
  Object.entries(query ?? {}).forEach(([key, value]) => value !== undefined && url.searchParams.set(key, String(value)))
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${accessToken}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (response.status === 401) throw new GoogleAuthError("A autorização da Google expirou.")
  if (method === "DELETE" && (response.status === 404 || response.status === 410)) return null
  if (!response.ok) throw new Error(`O Google Calendar respondeu com erro (${response.status}).`)
  return response.status === 204 ? null : response.json()
}

async function listAll(accessToken, query, calendarId = "primary") {
  const items = []
  let pageToken
  do {
    const page = await call(accessToken, `/calendars/${encodeURIComponent(calendarId)}/events`, { query: { ...query, pageToken } })
    items.push(...(page.items ?? []))
    pageToken = page.nextPageToken
  } while (pageToken)
  return items
}

export function listAzeitonaEvents(accessToken) {
  return listAll(accessToken, { privateExtendedProperty: "azeitona=1", maxResults: 2500, showDeleted: false })
}

export function listEventsBetween(accessToken, timeMin, timeMax, calendarId = "primary") {
  return listAll(accessToken, { timeMin, timeMax, singleEvents: true, orderBy: "startTime", maxResults: 2500, showDeleted: false }, calendarId)
}

// Calendários da conta (o principal aparece com o id "primary").
export async function listCalendars(accessToken) {
  const page = await call(accessToken, "/users/me/calendarList", { query: { minAccessRole: "reader", maxResults: 250 } })
  return (page.items ?? []).map((calendar) => ({ id: calendar.primary ? "primary" : calendar.id, name: calendar.summaryOverride || calendar.summary || calendar.id, primary: Boolean(calendar.primary) }))
}

export const insertEvent = (accessToken, body) => call(accessToken, "/calendars/primary/events", { method: "POST", body })
export const updateEvent = (accessToken, id, body) => call(accessToken, `/calendars/primary/events/${encodeURIComponent(id)}`, { method: "PUT", body })
export const deleteEvent = (accessToken, id) => call(accessToken, `/calendars/primary/events/${encodeURIComponent(id)}`, { method: "DELETE" })
