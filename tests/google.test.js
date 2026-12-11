import { describe, expect, it } from "vitest"
import { buildDesiredEvents, eventBody, googleEventToItem, recurrenceRule } from "@/lib/google/mapping"
import { getItemsForDate } from "@/lib/calendar-items"

const TZ = "Europe/Lisbon"

describe("Azeitona → Google", () => {
  it("tarefa com hora vira evento com início, fim e marca da Azeitona", () => {
    const body = eventBody({ key: "task:personal:t1", title: "Lixo", label: "Pessoal", date: "2026-10-09", time: "20:00", duration: 30 }, TZ)
    expect(body.start).toEqual({ dateTime: "2026-10-09T20:00:00", timeZone: TZ })
    expect(body.end).toEqual({ dateTime: "2026-10-09T20:30:00", timeZone: TZ })
    expect(body.extendedProperties.private).toMatchObject({ azeitona: "1", azeitonaKey: "task:personal:t1" })
    expect(body.description).toContain("Azeitona · Pessoal")
  })

  it("passa a meia-noite para o dia seguinte", () => {
    const body = eventBody({ key: "k", title: "x", date: "2026-10-09", time: "23:30", duration: 60 }, TZ)
    expect(body.end.dateTime).toBe("2026-10-10T00:30:00")
  })

  it("evento sem hora fica de dia inteiro", () => {
    const body = eventBody({ key: "k", title: "Feriado", date: "2026-10-09", time: "" }, TZ)
    expect(body.start).toEqual({ date: "2026-10-09" })
    expect(body.end).toEqual({ date: "2026-10-10" })
  })

  it("converte repetições, incluindo o fim do mês", () => {
    expect(recurrenceRule("daily", "2026-10-09")).toEqual(["RRULE:FREQ=DAILY"])
    expect(recurrenceRule("weekly", "2026-10-09")).toEqual(["RRULE:FREQ=WEEKLY"])
    expect(recurrenceRule("monthly", "2026-10-09")).toEqual(["RRULE:FREQ=MONTHLY;BYMONTHDAY=9"])
    expect(recurrenceRule("monthly", "2026-01-31")).toEqual(["RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1"])
    expect(recurrenceRule("none", "2026-10-09")).toBeNull()
  })

  it("o hash só muda quando o evento muda", () => {
    const a = eventBody({ key: "k", title: "x", date: "2026-10-09", time: "10:00", duration: 60 }, TZ)
    const b = eventBody({ key: "k", title: "x", date: "2026-10-09", time: "10:00", duration: 60 }, TZ)
    const c = eventBody({ key: "k", title: "x", date: "2026-10-09", time: "11:00", duration: 60 }, TZ)
    expect(a.extendedProperties.private.azeitonaHash).toBe(b.extendedProperties.private.azeitonaHash)
    expect(a.extendedProperties.private.azeitonaHash).not.toBe(c.extendedProperties.private.azeitonaHash)
  })

  it("envia eventos e tarefas com hora (pessoais e partilhadas), sem tarefas sem hora nem antigas", () => {
    const desired = buildDesiredEvents({
      tasks: [
        { id: "a", title: "Com hora", date: "2026-10-09", time: "09:00", scope: "personal", label: "Pessoal" },
        { id: "b", title: "Casa", date: "2026-10-10", time: "18:00", scope: "ORG1", label: "Casa" },
        { id: "c", title: "Sem hora", date: "2026-10-09", time: "" },
        { id: "d", title: "Antiga", date: "2026-01-01", time: "09:00", scope: "personal" },
        { id: "e", title: "Repetida antiga", date: "2026-01-01", time: "09:00", scope: "personal", recurrence: "weekly" },
        { id: "f", title: "Feita", date: "2026-10-09", time: "10:00", scope: "personal", done: true },
      ],
      events: [{ id: "ev", title: "Dentista", type: "Saúde", date: "2026-10-12", time: "15:00", duration: 60, recurrence: "none" }],
    }, "2026-10-09", TZ)
    expect(desired.map((item) => item.key).sort()).toEqual(["event:ev", "task:ORG1:b", "task:personal:a", "task:personal:e", "task:personal:f"])
    expect(desired.find((item) => item.key === "task:personal:f").body.summary).toBe("✓ Feita")
  })
})

describe("Google → Azeitona", () => {
  it("converte eventos com hora e de dia inteiro, e ignora os da Azeitona", () => {
    const timed = googleEventToItem({ id: "g1", summary: "Reunião", start: { dateTime: "2026-10-09T10:00:00+01:00" }, end: { dateTime: "2026-10-09T11:30:00+01:00" }, htmlLink: "https://calendar.google.com/x" })
    expect(timed).toMatchObject({ id: "g1", title: "Reunião", duration: 90, link: "https://calendar.google.com/x" })
    expect(googleEventToItem({ id: "g2", summary: "Férias", start: { date: "2026-10-09" } })).toMatchObject({ date: "2026-10-09", time: "" })
    expect(googleEventToItem({ id: "g3", start: { date: "2026-10-09" }, extendedProperties: { private: { azeitona: "1" } } })).toBeNull()
    expect(googleEventToItem({ id: "g4", status: "cancelled", start: { date: "2026-10-09" } })).toBeNull()
  })

  it("os eventos do Google aparecem no calendário do dia", () => {
    const items = getItemsForDate({ google: [{ id: "g1", title: "Reunião", date: "2026-10-09", time: "10:00", duration: 60 }] }, "2026-10-09")
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({ kind: "google", start: 600, duration: 60 })
  })
})
