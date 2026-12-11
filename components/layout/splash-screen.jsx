import { useEffect, useState } from "react"

const VISIBLE_MS = 2200
const FADE_MS = 400

// Boas-vindas ao abrir a app: nome, frase curta e a mascote. Toca para saltar.
export function SplashScreen() {
  const [phase, setPhase] = useState("visible")

  useEffect(() => {
    if (phase === "visible") {
      const timeout = window.setTimeout(() => setPhase("leaving"), VISIBLE_MS)
      return () => window.clearTimeout(timeout)
    }
    if (phase === "leaving") {
      const timeout = window.setTimeout(() => setPhase("gone"), FADE_MS)
      return () => window.clearTimeout(timeout)
    }
    return undefined
  }, [phase])

  if (phase === "gone") return null

  return (
    <div
      role="status"
      onClick={() => setPhase("leaving")}
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-cream px-8 text-center transition-opacity ${phase === "leaving" ? "opacity-0" : "opacity-100"}`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <div className="flex size-36 items-end justify-center overflow-hidden rounded-full border border-sand bg-cream-card">
        <img src="/mascot/busto.png" alt="" className="block size-[122px] object-contain" />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold text-olive-dark/75">Bem-vindo ao</p>
        <h1 className="font-display text-4xl font-extrabold text-olive-deep">Azeitona Assistant</h1>
        <p className="mx-auto max-w-[17rem] text-[15px] leading-relaxed text-olive-dark">
          O teu assistente pessoal para organizar a agenda, as tarefas e a alimentação do dia a dia.
        </p>
      </div>
    </div>
  )
}
