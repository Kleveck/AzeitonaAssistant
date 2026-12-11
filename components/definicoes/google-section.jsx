import { useEffect, useState } from "react"
import { CalendarDays } from "lucide-react"
import { Card, PrimaryButton, SecondaryButton, SectionTitle } from "@/components/ui"
import { googleCalendarAvailable, preloadGoogle } from "@/lib/google/client"
import { authorizeGoogleCalendar, disconnectGoogleCalendar, loadGoogleCalendarList, setGoogleCalendars, useGoogleCalendarState } from "@/lib/google/sync"

// Ligação ao Google Calendar (nos dois sentidos). A sincronização em si acontece na Agenda.
export function GoogleSection() {
  const google = useGoogleCalendarState()
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState([])

  useEffect(() => {
    if (googleCalendarAvailable) preloadGoogle().catch(() => {})
  }, [])

  if (!googleCalendarAvailable) return null

  const connect = async () => {
    setBusy(true)
    await authorizeGoogleCalendar()
    setBusy(false)
  }

  const chooseCalendars = async () => {
    setBusy(true)
    const loaded = await loadGoogleCalendarList()
    setBusy(false)
    if (!loaded) return
    setDraft(google.calendars)
    setEditing(true)
  }

  const toggleCalendar = (id) => setDraft((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]))

  const saveCalendars = async () => {
    setBusy(true)
    await setGoogleCalendars(draft)
    setBusy(false)
    setEditing(false)
  }

  const disconnect = async () => {
    if (!window.confirm("Desligar o Google Calendar?")) return
    const removeEvents = window.confirm("Apagar também do Google Calendar as tarefas e eventos que a Azeitona lá pôs?\n\nOK = apagar · Cancelar = deixar ficar")
    setBusy(true)
    await disconnectGoogleCalendar({ removeEvents })
    setBusy(false)
  }

  const lastSync = google.lastSync ? new Date(google.lastSync).toLocaleString("pt-PT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : null

  return (
    <section className="space-y-2">
      <SectionTitle>Google Calendar</SectionTitle>
      <Card className="space-y-3 p-3.5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-calm text-calm-text"><CalendarDays className="size-5" /></span>
          <p className="text-sm text-olive-deep">
            {google.enabled
              ? `Ligado. Os eventos do Google aparecem na Agenda e as tuas tarefas com hora e eventos vão para o Google.${lastSync ? ` Última sincronização: ${lastSync}.` : ""}`
              : "Liga o teu Google Calendar: os eventos do Google aparecem na Agenda, e as tarefas com hora e os eventos da Azeitona (também os partilhados) vão para o Google."}
          </p>
        </div>
        {google.enabled && <p className="text-xs text-olive-dark">A sincronização acontece com a app aberta, na Agenda. A autorização da Google dura cerca de 1 hora; depois toca em "Sincronizar" na Agenda.</p>}
        {google.enabled && !editing && (
          <div className="space-y-2">
            <p className="text-xs text-olive-dark">
              A mostrar: {google.calendars.map((id) => google.calendarList.find((calendar) => calendar.id === id)?.name ?? (id === "primary" ? "Principal" : id)).join(", ")}.
            </p>
            <SecondaryButton onClick={chooseCalendars} disabled={busy} className="w-full">Escolher calendários</SecondaryButton>
            {google.status === "error" && !google.token?.canListCalendars && <SecondaryButton onClick={connect} disabled={busy} className="w-full">Dar permissão para ver a lista</SecondaryButton>}
          </div>
        )}
        {google.enabled && editing && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-olive-deep">Calendários a mostrar</p>
            <ul>
              {google.calendarList.map((calendar) => (
                <li key={calendar.id}>
                  <label className="flex min-h-11 items-center gap-3 text-sm text-olive-deep">
                    <input type="checkbox" checked={calendar.primary || draft.includes(calendar.id)} disabled={calendar.primary} onChange={() => toggleCalendar(calendar.id)} className="size-5" />
                    <span className="min-w-0 flex-1 truncate">{calendar.name}{calendar.primary ? " (principal)" : ""}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <SecondaryButton onClick={() => setEditing(false)} disabled={busy} className="flex-1">Cancelar</SecondaryButton>
              <PrimaryButton onClick={saveCalendars} disabled={busy} className="flex-1">{busy ? "A guardar…" : "Guardar"}</PrimaryButton>
            </div>
          </div>
        )}
        {google.status === "error" && google.error && <p className="rounded-xl bg-danger-bg p-2.5 text-xs font-semibold text-danger-text">{google.error}</p>}
        {google.enabled
          ? !editing && <SecondaryButton onClick={disconnect} disabled={busy} className="w-full">Desligar Google Calendar</SecondaryButton>
          : <PrimaryButton onClick={connect} disabled={busy} className="w-full">{busy ? "A ligar…" : "Ligar Google Calendar"}</PrimaryButton>}
      </Card>
    </section>
  )
}
