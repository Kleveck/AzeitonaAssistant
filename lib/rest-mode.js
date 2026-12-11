import { timeToMinutes } from "@/lib/utils/dates"

// Modo descanso: silencia as notificações da Azeitona durante a noite.
const REST_DEFAULTS = { enabled: true, start: "23:00", end: "07:30" }

export function restSettings(profile = {}) {
  return {
    enabled: profile.restEnabled ?? REST_DEFAULTS.enabled,
    start: profile.restStart ?? REST_DEFAULTS.start,
    end: profile.restEnd ?? REST_DEFAULTS.end,
  }
}

export function isRestTime(profile, date = new Date()) {
  const { enabled, start, end } = restSettings(profile)
  if (!enabled) return false
  const now = date.getHours() * 60 + date.getMinutes()
  const from = timeToMinutes(start)
  const to = timeToMinutes(end)
  if (from === null || to === null || from === to) return false
  // O intervalo pode atravessar a meia-noite (ex.: 23:00 → 07:30).
  return from < to ? now >= from && now < to : now >= from || now < to
}
