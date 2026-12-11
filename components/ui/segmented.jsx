// Seletor de secções (ex.: Calendário | Tarefas; Compras | Receitas | Refeições | Calorias).
export function Segmented({ options, value, onChange, label, className = "" }) {
  return (
    <div role="tablist" aria-label={label} className={`flex gap-1 rounded-2xl border border-sand bg-cream-card p-1 ${className}`}>
      {options.map((option) => {
        const selected = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.id)}
            className={`min-h-[38px] min-w-0 flex-1 truncate rounded-xl px-2 text-[13px] transition-colors ${selected ? "bg-olive font-bold text-cream-soft" : "font-semibold text-olive-dark/75 hover:text-olive-deep"}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
