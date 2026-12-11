import { describe, expect, it } from "vitest"
import { eventOccursOn, getItemsForDate } from "@/lib/calendar-items"
import { currentOccurrence, occursOn, tasksOnDate, toggleOccurrenceDone } from "@/lib/recurrence"
import { compareTasks, normalizeTask } from "@/lib/tasks"
import { legacyDayToDateKey, toDateKey, weekDates } from "@/lib/utils/dates"

describe("occursOn", () => {
  it("sem repetição só acontece na data", () => {
    expect(occursOn("none", "2026-10-09", "2026-10-09")).toBe(true)
    expect(occursOn("none", "2026-10-09", "2026-10-10")).toBe(false)
    expect(occursOn(undefined, "2026-10-09", "2026-10-09")).toBe(true)
  })

  it("não acontece antes do início", () => {
    expect(occursOn("daily", "2026-10-09", "2026-10-08")).toBe(false)
    expect(occursOn("weekly", "2026-10-09", "2026-10-02")).toBe(false)
  })

  it("diária acontece todos os dias", () => {
    expect(occursOn("daily", "2026-10-09", "2026-12-31")).toBe(true)
  })

  it("semanal acontece no mesmo dia da semana", () => {
    expect(occursOn("weekly", "2026-10-09", "2026-10-16")).toBe(true)
    expect(occursOn("weekly", "2026-10-09", "2026-10-17")).toBe(false)
  })

  it("mensal acontece no mesmo dia do mês e usa o último dia em meses curtos", () => {
    expect(occursOn("monthly", "2026-01-15", "2026-03-15")).toBe(true)
    expect(occursOn("monthly", "2026-01-15", "2026-03-16")).toBe(false)
    expect(occursOn("monthly", "2026-01-31", "2026-02-28")).toBe(true)
    expect(occursOn("monthly", "2026-01-31", "2026-02-27")).toBe(false)
    expect(occursOn("monthly", "2026-01-31", "2026-04-30")).toBe(true)
    expect(occursOn("monthly", "2026-01-31", "2026-03-31")).toBe(true)
  })
})

describe("tarefas repetidas", () => {
  const weekly = { id: "a", title: "Lixo", date: "2026-10-06", time: "20:00", recurrence: "weekly", doneDates: ["2026-10-13"] }

  it("gera ocorrências com o estado do próprio dia", () => {
    expect(tasksOnDate([weekly], "2026-10-13")[0]).toMatchObject({ date: "2026-10-13", done: true, startDate: "2026-10-06" })
    expect(tasksOnDate([weekly], "2026-10-20")[0]).toMatchObject({ date: "2026-10-20", done: false })
    expect(tasksOnDate([weekly], "2026-10-14")).toEqual([])
  })

  it("a lista mostra a ocorrência em atraso por fazer", () => {
    // terça 06 feita? não: doneDates só tem o dia 13
    expect(currentOccurrence(weekly, "2026-10-08")).toMatchObject({ date: "2026-10-06", done: false })
  })

  it("depois de feita, a lista passa para a próxima ocorrência", () => {
    expect(currentOccurrence(weekly, "2026-10-14")).toMatchObject({ date: "2026-10-20", done: false })
  })

  it("no próprio dia feita, continua a aparecer como feita", () => {
    expect(currentOccurrence(weekly, "2026-10-13")).toMatchObject({ date: "2026-10-13", done: true })
  })

  it("antes de começar mostra a primeira ocorrência", () => {
    expect(currentOccurrence(weekly, "2026-10-01")).toMatchObject({ date: "2026-10-06" })
  })

  it("tarefas simples ficam como estão", () => {
    const simple = { id: "b", title: "x", date: "2026-10-01", done: false }
    expect(currentOccurrence(simple, "2026-10-09")).toBe(simple)
  })

  it("marca e desmarca uma ocorrência sem mexer nas outras", () => {
    const added = toggleOccurrenceDone(weekly, "2026-10-20")
    expect(added).toEqual(["2026-10-13", "2026-10-20"])
    expect(toggleOccurrenceDone({ doneDates: added }, "2026-10-13")).toEqual(["2026-10-20"])
  })

  it("limita o histórico de ocorrências feitas", () => {
    const many = { doneDates: Array.from({ length: 80 }, (_, index) => `2026-01-${String(index).padStart(2, "0")}`) }
    expect(toggleOccurrenceDone(many, "2027-01-01")).toHaveLength(60)
  })
})

describe("calendário", () => {
  it("mostra todas as ocorrências de tarefas repetidas com hora", () => {
    const task = { id: "a", title: "Lixo", date: "2026-10-06", time: "20:00", duration: 15, recurrence: "weekly", scope: "personal", label: "Pessoal" }
    expect(getItemsForDate({ tasks: [task] }, "2026-10-20")).toHaveLength(1)
    expect(getItemsForDate({ tasks: [task] }, "2026-10-21")).toHaveLength(0)
  })

  it("tarefas sem hora aparecem no calendário como dia inteiro", () => {
    const items = getItemsForDate({ tasks: [{ id: "a", title: "x", date: "2026-10-06", time: "" }] }, "2026-10-06")
    expect(items).toHaveLength(1)
    expect(items[0].start).toBeNull()
  })

  it("eventos repetidos respeitam a repetição", () => {
    expect(eventOccursOn({ date: "2026-10-06", recurrence: "daily" }, "2026-10-07")).toBe(true)
    expect(eventOccursOn({ date: "2026-10-06", recurrence: "weekly" }, "2026-10-13")).toBe(true)
    expect(eventOccursOn({ date: "2026-10-06", recurrence: "none" }, "2026-10-13")).toBe(false)
    expect(eventOccursOn({ day: "Ter", recurrence: "weekly" }, "2026-10-13")).toBe(true)
  })
})

describe("datas e tarefas", () => {
  it("toDateKey usa a data local", () => {
    expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05")
  })

  it("a semana começa à segunda", () => {
    const week = weekDates(new Date(2026, 9, 9)).map((date) => toDateKey(date))
    expect(week[0]).toBe("2026-10-05")
    expect(week[6]).toBe("2026-10-11")
  })

  it("converte dias antigos em datas reais", () => {
    const today = new Date(2026, 9, 9)
    expect(legacyDayToDateKey("Hoje", today)).toBe("2026-10-09")
    expect(legacyDayToDateKey("Amanhã", today)).toBe("2026-10-10")
    expect(legacyDayToDateKey("Seg", today)).toBe("2026-10-05")
  })

  it("normaliza tarefas antigas e ordena por data e hora", () => {
    expect(normalizeTask({ id: "x", title: "Velha", day: "Amanhã" }).date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    const sorted = [
      { title: "b", date: "2026-10-10", time: "" },
      { title: "a", date: "2026-10-09", time: "10:00" },
      { title: "c", date: "2026-10-09", time: "08:00" },
    ].sort(compareTasks)
    expect(sorted.map((task) => task.title)).toEqual(["c", "a", "b"])
  })
})

describe("sobreposição no calendário", () => {
  const item = (key, start, duration) => ({ key, start, duration })

  it("põe em colunas os itens que se sobrepõem e separa os que não", async () => {
    const { groupOverlaps } = await import("@/components/agenda/day-timeline")
    const groups = groupOverlaps([item("a", 600, 90), item("b", 630, 60), item("c", 640, 30), item("d", 800, 60)])
    expect(groups).toHaveLength(2)
    expect(groups[0].columns).toHaveLength(3)
    expect(groups[0].end).toBe(690)
    expect(groups[1].columns).toHaveLength(1)
  })

  it("itens seguidos não contam como sobrepostos", async () => {
    const { groupOverlaps } = await import("@/components/agenda/day-timeline")
    expect(groupOverlaps([item("a", 600, 60), item("b", 660, 60)])).toHaveLength(2)
  })
})

describe("ordem das tarefas", () => {
  it("à mesma hora, a que acaba primeiro fica primeiro", async () => {
    const { compareTasks } = await import("@/lib/tasks")
    const long = { title: "A", date: "2026-10-10", time: "10:00", duration: 90 }
    const short = { title: "B", date: "2026-10-10", time: "10:00", duration: 30 }
    expect([long, short].sort(compareTasks).map((task) => task.title)).toEqual(["B", "A"])
  })
})

describe("horário da sobreposição", () => {
  it("devolve só o período em que dois itens coincidem", async () => {
    const { overlapRanges } = await import("@/components/agenda/day-timeline")
    expect(overlapRanges([{ start: 600, duration: 90 }, { start: 660, duration: 120 }])).toEqual([{ start: 660, end: 690 }])
  })
})

describe("regras de atraso e transição", () => {
  const now = new Date(2026, 9, 13, 15, 0)

  it("evento do Google termina sozinho, sem ficar em atraso", () => {
    const google = [{ id: "g", title: "Reunião", date: "2026-10-13", time: "10:00", duration: 60 }]
    const [item] = getItemsForDate({ google }, "2026-10-13", now)
    expect(item.done).toBe(true)
    expect(item.ended).toBe(true)
  })

  it("evento do Google ainda a decorrer não está terminado", () => {
    const google = [{ id: "g", title: "Reunião", date: "2026-10-13", time: "14:30", duration: 60 }]
    expect(getItemsForDate({ google }, "2026-10-13", now)[0].ended).toBeUndefined()
  })

  it("tarefa sem hora transita para hoje", () => {
    const task = { id: "t", title: "x", date: "2026-10-10", time: "", done: false }
    const items = getItemsForDate({ tasks: [task] }, "2026-10-13", now)
    expect(items).toHaveLength(1)
    expect(items[0].carried).toBe(true)
  })

  it("tarefa com hora fica na data original, pendente", () => {
    const task = { id: "t", title: "x", date: "2026-10-10", time: "09:00", done: false }
    expect(getItemsForDate({ tasks: [task] }, "2026-10-13", now)).toHaveLength(0)
    expect(getItemsForDate({ tasks: [task] }, "2026-10-10", now)[0].done).toBe(false)
  })
})
