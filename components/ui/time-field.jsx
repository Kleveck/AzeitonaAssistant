import { useEffect, useRef, useState } from "react"

const FACE = 256
const CENTER = FACE / 2
const OUTER = 104
const INNER = 68
const RING_SPLIT = (OUTER + INNER) / 2

// Posição no mostrador para um ângulo em graus (0 = topo, sentido dos ponteiros).
function pointAt(degrees, radius) {
  const angle = (degrees * Math.PI) / 180
  return { left: CENTER + radius * Math.sin(angle), top: CENTER - radius * Math.cos(angle) }
}

const hourMarks = [
  ...Array.from({ length: 12 }, (_, index) => ({ label: String(index === 0 ? 12 : index), degrees: index * 30, radius: OUTER })),
  ...Array.from({ length: 12 }, (_, index) => ({ label: index === 0 ? "00" : String(index + 12), degrees: index * 30, radius: INNER })),
]
const minuteMarks = Array.from({ length: 12 }, (_, index) => ({ label: String(index * 5).padStart(2, "0"), degrees: index * 30, radius: OUTER }))

const pad = (number) => String(number).padStart(2, "0")

// Sem hora definida, começa na hora atual.
export function parseTime(value, now = new Date()) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value ?? "")
  if (!match) return { hour: now.getHours(), minute: now.getMinutes() }
  return { hour: Number(match[1]) % 24, minute: Number(match[2]) % 60 }
}

// Horas como no Android: 1–12 no anel de fora, 13–23 e 00 no de dentro.
export function hourHand(hour) {
  const outer = hour >= 1 && hour <= 12
  return { degrees: (hour % 12) * 30, radius: outer ? OUTER : INNER }
}

// Converte um ponto do mostrador (relativo ao centro) em hora ou minuto.
export function valueFromPoint(mode, dx, dy) {
  const degrees = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360
  if (mode === "minute") return Math.round(degrees / 6) % 60
  const step = Math.round(degrees / 30) % 12
  const inner = Math.hypot(dx, dy) < RING_SPLIT
  if (inner) return step === 0 ? 0 : step + 12
  return step === 0 ? 12 : step
}

// Relógio da app, ao estilo do Android, com os botões dimensionados para caber em ecrãs estreitos.
// O ponteiro arrasta-se com o dedo: as horas mudam de 1 em 1 e os minutos de 1 em 1.
// Só passa das horas para os minutos ao carregar em "Definir".
export function ClockDialog({ value, allowEmpty, onSet, onClear, onClose }) {
  const [time, setTime] = useState(() => parseTime(value))
  const [mode, setMode] = useState("hour")
  const faceRef = useRef(null)
  const dragging = useRef(false)

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const updateFromEvent = (event) => {
    const rect = faceRef.current.getBoundingClientRect()
    const scale = FACE / rect.width
    const dx = (event.clientX - rect.left) * scale - CENTER
    const dy = (event.clientY - rect.top) * scale - CENTER
    const next = valueFromPoint(mode, dx, dy)
    setTime((current) => (mode === "hour" ? { ...current, hour: next } : { ...current, minute: next }))
  }

  const onPointerDown = (event) => {
    dragging.current = true
    event.currentTarget.setPointerCapture?.(event.pointerId)
    updateFromEvent(event)
  }
  const onPointerMove = (event) => {
    if (dragging.current) updateFromEvent(event)
  }
  const onPointerUp = () => {
    dragging.current = false
  }

  // "Definir" confirma primeiro a hora (passa aos minutos) e depois os minutos (guarda).
  const confirm = () => {
    if (mode === "hour") setMode("minute")
    else onSet(`${pad(time.hour)}:${pad(time.minute)}`)
  }

  // Teclado: setas mudam 1 hora ou 1 minuto.
  const onKeyDown = (event) => {
    const delta = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key]
    if (!delta) return
    event.preventDefault()
    setTime((current) => (mode === "hour"
      ? { ...current, hour: (current.hour + delta + 24) % 24 }
      : { ...current, minute: (current.minute + delta + 60) % 60 }))
  }

  const hand = mode === "hour" ? hourHand(time.hour) : { degrees: time.minute * 6, radius: OUTER }
  const handEnd = pointAt(hand.degrees, hand.radius)
  const marks = mode === "hour" ? hourMarks : minuteMarks
  const selectedLabel = mode === "hour" ? (hand.radius === INNER ? pad(time.hour) : String(time.hour)) : pad(time.minute)
  const onMark = mode === "minute" ? time.minute % 5 === 0 : true

  const headerPart = (part, text) => (
    <button type="button" onClick={() => setMode(part)} aria-pressed={mode === part} className={`rounded-lg px-1 transition-opacity ${mode === part ? "opacity-100" : "opacity-60"}`}>{text}</button>
  )

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-[rgb(47_53_33/0.45)] dark:bg-black/60" />
      <div role="dialog" aria-modal="true" aria-label="Escolher hora" className="relative w-full max-w-[340px] overflow-hidden rounded-[28px] bg-cream-card shadow-xl">
        <div className="flex items-center justify-center bg-olive py-5 font-display text-[56px] font-bold leading-none text-cream-soft">
          {headerPart("hour", pad(time.hour))}<span className="opacity-60">:</span>{headerPart("minute", pad(time.minute))}
        </div>

        <div className="px-4 pt-5">
          <div
            ref={faceRef}
            role="slider"
            tabIndex={0}
            aria-label={mode === "hour" ? "Horas" : "Minutos"}
            aria-valuemin={0}
            aria-valuemax={mode === "hour" ? 23 : 59}
            aria-valuenow={mode === "hour" ? time.hour : time.minute}
            aria-valuetext={`${pad(time.hour)}:${pad(time.minute)}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            className="relative mx-auto touch-none select-none rounded-full bg-cream outline-none focus-visible:ring-2 focus-visible:ring-olive"
            style={{ width: FACE, height: FACE }}
          >
            {marks.map((mark) => {
              const { left, top } = pointAt(mark.degrees, mark.radius)
              const inner = mark.radius === INNER
              return (
                <span key={`${mark.radius}-${mark.label}`} className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 ${inner ? "text-[13px] text-olive-dark" : "text-base text-olive-deep"}`} style={{ left, top }}>
                  {mark.label}
                </span>
              )
            })}
            <svg width={FACE} height={FACE} className="pointer-events-none absolute inset-0 text-olive" aria-hidden="true">
              <line x1={CENTER} y1={CENTER} x2={handEnd.left} y2={handEnd.top} stroke="currentColor" strokeWidth="2" />
              <circle cx={CENTER} cy={CENTER} r="4" fill="currentColor" />
            </svg>
            <span
              className={`pointer-events-none absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-olive font-bold text-cream-soft ${hand.radius === INNER ? "size-9 text-[13px]" : "size-11 text-base"}`}
              style={{ left: handEnd.left, top: handEnd.top }}
            >
              {onMark ? selectedLabel : <span className="size-1.5 rounded-full bg-cream-soft" />}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1 px-3 pb-3 pt-4">
          {allowEmpty && <button type="button" onClick={onClear} className="mr-auto min-h-11 rounded-xl px-3 text-sm font-bold text-active">Limpar</button>}
          <button type="button" onClick={onClose} className="min-h-11 rounded-xl px-3 text-sm font-bold text-active">Cancelar</button>
          <button type="button" onClick={confirm} className="min-h-11 rounded-xl px-3 text-sm font-bold text-active">Definir</button>
        </div>
      </div>
    </div>
  )
}

export function TimeField({ id, value, onChange, allowEmpty = false, placeholder = "--:--", className = "" }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <>
      <button id={id} type="button" onClick={() => setOpen(true)} className={`${value ? "" : "text-olive-dark/60"} ${className}`}>
        {value || placeholder}
      </button>
      {open && (
        <ClockDialog
          value={value}
          allowEmpty={allowEmpty}
          onSet={(time) => { onChange(time); close() }}
          onClear={() => { onChange(""); close() }}
          onClose={close}
        />
      )}
    </>
  )
}
