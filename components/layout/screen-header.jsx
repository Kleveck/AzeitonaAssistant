import { ArrowLeft } from "lucide-react"

export function RoundButton({ label, onClick, primary = false, children, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors ${primary ? "bg-olive text-cream-soft hover:bg-olive/90" : "border border-sand bg-cream-card text-olive-deep hover:bg-cream-soft"} ${className}`}
    >
      {children}
    </button>
  )
}

// Cabeçalho dos ecrãs: título grande, botão de voltar opcional e ações à direita.
export function ScreenHeader({ title, onBack, actions }) {
  return (
    <header className="flex shrink-0 items-center gap-3 px-5 pb-3 pt-6">
      {onBack && (
        <RoundButton label="Voltar" onClick={onBack}>
          <ArrowLeft className="size-5" />
        </RoundButton>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-[30px] font-bold leading-tight text-olive-deep">{title}</h1>
      </div>
      {actions}
    </header>
  )
}
