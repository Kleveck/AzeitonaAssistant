import { useSyncExternalStore } from "react"
import { GoogleAuthError, deleteEvent, googleCalendarAvailable, insertEvent, listAzeitonaEvents, listCalendars, listEventsBetween, requestToken, revokeToken, updateEvent } from "./client"
import { buildDesiredEvents, googleEventToItem } from "./mapping"
import { addDays } from "@/lib/utils/dates"

// Estado da ligação ao Google Calendar, guardado neste dispositivo.
const KEYS = { enabled: "azeitona-google-enabled", token: "azeitona-google-token", events: "azeitona-google-events", lastSync: "azeitona-google-last-sync", calendars: "azeitona-google-calendars", calendarList: "azeitona-google-calendar-list" }
const PAST_DAYS = 30
const FUTURE_DAYS = 180

function read(key, fallback) {
  try {
    const value = window.localStorage.getItem(key)
    return value === null ? fallback : JSON.parse(value)
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    if (value === null || value === undefined) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
  }
}

const initial = typeof window === "undefined"
  ? { enabled: false, token: null, events: [], lastSync: null, calendars: ["primary"], calendarList: [], status: "idle", error: "" }
  : { enabled: googleCalendarAvailable && read(KEYS.enabled, false), token: read(KEYS.token, null), events: read(KEYS.events, []), lastSync: read(KEYS.lastSync, null), calendars: read(KEYS.calendars, ["primary"]), calendarList: read(KEYS.calendarList, []), status: "idle", error: "" }

let state = initial
const listeners = new Set()

function setState(patch) {
  state = { ...state, ...patch }
  if ("enabled" in patch) write(KEYS.enabled, patch.enabled || null)
  if ("token" in patch) write(KEYS.token, patch.token)
  if ("events" in patch) write(KEYS.events, patch.events)
  if ("lastSync" in patch) write(KEYS.lastSync, patch.lastSync)
  if ("calendars" in patch) write(KEYS.calendars, patch.calendars)
  if ("calendarList" in patch) write(KEYS.calendarList, patch.calendarList)
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useGoogleCalendarState() {
  return useSyncExternalStore(subscribe, () => state, () => initial)
}

export function tokenValid(current = state) {
  return Boolean(current.token?.accessToken && current.token.expiresAt > Date.now())
}

// Torna o Google igual ao que a Azeitona tem: cria, atualiza e apaga só os eventos marcados como da Azeitona.
async function reconcile(accessToken, sources) {
  const desired = buildDesiredEvents(sources)
  const existing = await listAzeitonaEvents(accessToken)
  const byKey = new Map()
  const extras = []
  existing.forEach((event) => {
    const key = event.extendedProperties?.private?.azeitonaKey
    if (!key || byKey.has(key)) extras.push(event)
    else byKey.set(key, event)
  })

  for (const { key, body } of desired) {
    const current = byKey.get(key)
    byKey.delete(key)
    if (!current) await insertEvent(accessToken, body)
    else if (current.extendedProperties?.private?.azeitonaHash !== body.extendedProperties.private.azeitonaHash) await updateEvent(accessToken, current.id, body)
  }
  for (const event of [...byKey.values(), ...extras]) await deleteEvent(accessToken, event.id)
}

async function fetchGoogleEvents(accessToken) {
  const today = new Date()
  const from = addDays(new Date(today.getFullYear(), today.getMonth(), today.getDate()), -PAST_DAYS)
  const to = addDays(from, PAST_DAYS + FUTURE_DAYS)
  const names = new Map(state.calendarList.map((calendar) => [calendar.id, calendar.name]))
  const results = await Promise.all(state.calendars.map(async (calendarId) => {
    try {
      const items = await listEventsBetween(accessToken, from.toISOString(), to.toISOString(), calendarId)
      return items.map(googleEventToItem).filter(Boolean).map((item) => (
        calendarId === "primary" ? item : { ...item, id: `${calendarId}:${item.id}`, calendar: names.get(calendarId) ?? "Google" }
      ))
    } catch (error) {
      // Um calendário sem acesso não deve impedir os restantes; só o principal é obrigatório.
      if (calendarId === "primary" || error instanceof GoogleAuthError) throw error
      return []
    }
  }))
  return results.flat()
}

// Carrega a lista de calendários da conta (precisa de autorização válida).
export async function loadGoogleCalendarList() {
  if (!tokenValid()) {
    setState({ status: "needs-auth" })
    return false
  }
  try {
    const calendarList = await listCalendars(state.token.accessToken)
    setState({ calendarList, error: "", status: state.status === "error" ? "idle" : state.status })
    return true
  } catch (error) {
    if (error instanceof GoogleAuthError) setState({ token: null, status: "needs-auth" })
    else setState({ status: "error", error: "Não foi possível ver os teus calendários. Toca em «Dar permissão» e autoriza a lista de calendários." })
    return false
  }
}

// Escolhe que calendários aparecem na Agenda e volta a ler os eventos.
export async function setGoogleCalendars(calendars) {
  setState({ calendars: calendars.length > 0 ? calendars : ["primary"] })
  if (!tokenValid()) return
  try {
    setState({ events: await fetchGoogleEvents(state.token.accessToken), lastSync: Date.now() })
  } catch (error) {
    if (error instanceof GoogleAuthError) setState({ token: null, status: "needs-auth" })
    else setState({ status: "error", error: error.message })
  }
}

let running = null
let pending = null

// `sources` = { tasks, events } da Agenda. Só corre com autorização válida; senão pede um toque.
export function syncGoogleCalendar(sources) {
  if (!state.enabled) return Promise.resolve()
  if (!tokenValid()) {
    setState({ status: "needs-auth" })
    return Promise.resolve()
  }
  if (running) {
    pending = sources
    return running
  }
  running = (async () => {
    setState({ status: "syncing", error: "" })
    try {
      const { accessToken } = state.token
      await reconcile(accessToken, sources)
      const events = await fetchGoogleEvents(accessToken)
      setState({ events, lastSync: Date.now(), status: "idle" })
    } catch (error) {
      if (error instanceof GoogleAuthError) setState({ token: null, status: "needs-auth" })
      else setState({ status: "error", error: error.message })
    } finally {
      running = null
      if (pending) {
        const next = pending
        pending = null
        syncGoogleCalendar(next)
      }
    }
  })()
  return running
}

// Pede autorização (abre a janela da Google) e sincroniza. Chamar a partir de um toque.
export async function authorizeGoogleCalendar(sources) {
  try {
    const token = await requestToken()
    setState({ enabled: true, token, status: "idle", error: "" })
  } catch (error) {
    if (!error.cancelled) setState({ status: "error", error: error.message })
    return false
  }
  if (sources) await syncGoogleCalendar(sources)
  return true
}

// Desliga. Com `removeEvents`, apaga do Google os eventos criados pela Azeitona (precisa de autorização válida).
export async function disconnectGoogleCalendar({ removeEvents = false } = {}) {
  if (removeEvents && !tokenValid()) {
    try {
      setState({ token: await requestToken() })
    } catch {
    }
  }
  const token = state.token
  if (removeEvents && tokenValid()) {
    try {
      const existing = await listAzeitonaEvents(token.accessToken)
      for (const event of existing) await deleteEvent(token.accessToken, event.id)
    } catch {
    }
  }
  if (token?.accessToken) revokeToken(token.accessToken)
  setState({ enabled: false, token: null, events: [], lastSync: null, calendars: ["primary"], calendarList: [], status: "idle", error: "" })
}


export { googleCalendarAvailable }
