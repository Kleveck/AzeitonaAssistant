import { useEffect } from "react"
import { Check, X } from "lucide-react"

// Peças de interface partilhadas pelos ecrãs do design "Tartaruga".

export const fieldClass = "h-[46px] w-full min-w-0 rounded-[14px] border border-sand bg-cream px-3.5 text-sm text-olive-deep outline-none placeholder:text-olive-dark/60 focus:border-olive disabled:opacity-50"

export function Field({ label, htmlFor, children, className = "" }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={htmlFor} className="text-xs font-bold text-olive-dark/75">{label}</label>
      {children}
    </div>
  )
}

export function Chip({ selected = false, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`h-9 shrink-0 rounded-full border px-3.5 text-[13px] transition-colors ${selected ? "border-olive bg-olive font-bold text-cream-soft" : "border-sand bg-cream-card font-semibold text-olive-deep hover:bg-cream-soft"} ${className}`}
    >
      {children}
    </button>
  )
}

const tagTones = {
  neutral: "bg-green-block text-green-text",
  warm: "bg-warm-block text-warm-text",
  danger: "bg-danger-bg text-danger-text",
  accent: "bg-olive text-cream-soft",
}

export function Tag({ tone = "neutral", children, className = "" }) {
  return <span className={`inline-flex max-w-[10rem] shrink-0 truncate rounded-lg px-2 py-[3px] text-[11px] font-bold ${tagTones[tone]} ${className}`}>{children}</span>
}

export function CheckCircle({ done, label, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={done} aria-label={label} className="-mx-[9px] grid size-11 shrink-0 place-items-center">
      <span className={`grid size-[26px] place-items-center rounded-full ${done ? "bg-olive text-cream-soft" : "border-2 border-sand"}`}>
        {done && <Check className="size-3.5" strokeWidth={3.2} />}
      </span>
    </button>
  )
}

export function SectionTitle({ children, right, className = "" }) {
  return (
    <div className={`flex items-baseline justify-between gap-2 ${className}`}>
      <h2 className="font-display text-lg font-bold text-olive-deep">{children}</h2>
      {right}
    </div>
  )
}

export function Card({ children, className = "" }) {
  return <div className={`rounded-[22px] border border-sand bg-cream-card ${className}`}>{children}</div>
}

export function PrimaryButton({ children, className = "", ...props }) {
  return <button type="button" {...props} className={`min-h-[38px] rounded-xl bg-olive px-3.5 text-[13px] font-bold text-cream-soft transition-opacity disabled:opacity-50 ${className}`}>{children}</button>
}

export function SecondaryButton({ children, className = "", ...props }) {
  return <button type="button" {...props} className={`min-h-[38px] rounded-xl border border-sand px-3.5 text-[13px] font-semibold text-olive-deep transition-colors hover:bg-cream-soft ${className}`}>{children}</button>
}

// Painel que sobe do fundo do ecrã (ex.: Nova tarefa).
export function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-[rgb(47_53_33/0.38)] dark:bg-black/60" />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative max-h-[92%] overflow-y-auto rounded-t-[28px] bg-cream-card px-5 pb-6 pt-2.5">
        <div className="mx-auto mb-3.5 h-[5px] w-10 rounded-full bg-sand" />
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-olive-deep">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="grid size-11 place-items-center rounded-full border border-sand bg-cream-card text-olive-deep"><X className="size-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
