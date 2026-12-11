import { renderToString } from "react-dom/server"
import { beforeAll, describe, expect, it } from "vitest"
import { toDateKey } from "@/lib/utils/dates"

const today = toDateKey()
const store = {
  "azeitona-tasks": JSON.stringify([
    { id: "r1", title: "Levar o lixo", detail: "", date: today, time: "20:00", duration: 15, done: false, recurrence: "daily", doneDates: [] },
    { id: "r2", title: "Limpar a casa de banho", detail: "", date: today, time: "", duration: 60, done: false, recurrence: "weekly", doneDates: [today] },
  ]),
}

beforeAll(() => {
  globalThis.window = { localStorage: { getItem: (key) => store[key] ?? null, setItem: () => {} }, addEventListener: () => {}, removeEventListener: () => {} }
  globalThis.Notification = undefined
})

describe("ecrãs", () => {
  it("renderizam sem erros com tarefas repetidas", async () => {
    const { AgendaScreen } = await import("@/components/agenda/agenda-screen")
    const { InicioScreen } = await import("@/components/inicio/inicio-screen")
    const { default: App } = await import("@/src/App")
    const agenda = renderToString(<AgendaScreen onOpenSettings={() => {}} />)
    const inicio = renderToString(<InicioScreen onOpenSettings={() => {}} onNavigate={() => {}} />)
    expect(agenda).toContain("Agenda")
    expect(inicio).toContain("Levar o lixo")
    // Com o Firebase ativo, a app espera pela sessão antes de mostrar o login ou o Início.
    expect(renderToString(<App />)).toMatch(/A carregar|Início/)
  })

  it("o ecrã de login tem email, Google e continuar sem conta", async () => {
    const { LoginScreen } = await import("@/components/login/login-screen")
    const html = renderToString(<LoginScreen onSkip={() => {}} />)
    expect(html).toContain("Continuar com Google")
    expect(html).toContain("Continuar sem conta")
    expect(html).toContain("Esqueci-me da palavra-passe")
  })
})


describe("relógio da app", () => {
  it("mostra a hora e os três botões", async () => {
    const { ClockDialog, TimeField } = await import("@/components/ui/time-field")
    const html = renderToString(<ClockDialog value="14:35" allowEmpty onSet={() => {}} onClear={() => {}} onClose={() => {}} />)
    expect(html).toContain(">14<")
    expect(html).toContain(">35<")
    for (const label of ["Limpar", "Cancelar", "Definir"]) expect(html).toContain(label)
    expect(renderToString(<TimeField id="t" value="" onChange={() => {}} allowEmpty />)).toContain("--:--")
  })

  it("sem hora começa na hora atual", async () => {
    const { parseTime } = await import("@/components/ui/time-field")
    expect(parseTime("", new Date(2026, 9, 9, 15, 29))).toEqual({ hour: 15, minute: 29 })
    expect(parseTime("08:05")).toEqual({ hour: 8, minute: 5 })
  })

  it("arrastar muda a hora de 1 em 1, no anel certo", async () => {
    const { valueFromPoint } = await import("@/components/ui/time-field")
    expect(valueFromPoint("hour", 0, -104)).toBe(12)   // topo, anel de fora
    expect(valueFromPoint("hour", 0, -68)).toBe(0)     // topo, anel de dentro
    expect(valueFromPoint("hour", 104, 0)).toBe(3)     // direita, fora
    expect(valueFromPoint("hour", 68, 0)).toBe(15)     // direita, dentro
    expect(valueFromPoint("hour", 0, 104)).toBe(6)
    expect(valueFromPoint("hour", -60, 0)).toBe(21)
  })

  it("arrastar muda os minutos de 1 em 1", async () => {
    const { valueFromPoint } = await import("@/components/ui/time-field")
    expect(valueFromPoint("minute", 0, -100)).toBe(0)
    const sixDegrees = (6 * Math.PI) / 180
    expect(valueFromPoint("minute", 100 * Math.sin(sixDegrees), -100 * Math.cos(sixDegrees))).toBe(1)
    expect(valueFromPoint("minute", 100, 0)).toBe(15)
    expect(valueFromPoint("minute", -100, 0)).toBe(45)
  })

  it("a hora 00 e 13–23 ficam no anel de dentro", async () => {
    const { hourHand } = await import("@/components/ui/time-field")
    expect(hourHand(0)).toMatchObject({ degrees: 0, radius: 68 })
    expect(hourHand(12)).toMatchObject({ degrees: 0, radius: 104 })
    expect(hourHand(15)).toMatchObject({ degrees: 90, radius: 68 })
    expect(hourHand(3)).toMatchObject({ degrees: 90, radius: 104 })
  })
})
