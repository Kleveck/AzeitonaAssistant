export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors ${checked ? "bg-olive" : "bg-sand"}`}
    >
      <span className={`absolute top-[3px] size-6 rounded-full bg-cream transition-all ${checked ? "left-[23px]" : "left-[3px]"}`} />
    </button>
  )
}
