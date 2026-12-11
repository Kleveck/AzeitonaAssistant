export function CalorieRing({ consumed, goal, size = 148, stroke = 14, subtitle }) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const pct = goal > 0 ? Math.min(consumed / goal, 1) : 0

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" className="stroke-sand" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-olive transition-all duration-700 ease-out"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference * pct} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-[30px] font-bold leading-none tabular-nums text-olive-deep">{consumed.toLocaleString("pt-PT")}</span>
        <span className="mt-1 text-xs text-olive-dark/75">{subtitle ?? `de ${goal.toLocaleString("pt-PT")} kcal`}</span>
      </div>
    </div>
  )
}
