import { useEffect, useState } from "react"
import { Camera, Loader2, Sparkles } from "lucide-react"
import { Mascot } from "@/components/ui/mascot"
import { ScreenHeader } from "@/components/layout/screen-header"
import { Card, CheckCircle, Chip, SecondaryButton, Tag, fieldClass } from "@/components/ui"
import { analyzeMealPhoto } from "@/lib/api/meal-analysis"
import { roundNutrition, sumNutrition } from "@/lib/nutrition"
import { defaultMealType } from "./shared"

const confidenceTone = { alta: "neutral", média: "warm", baixa: "danger" }
const typeChips = ["Pequeno-almoço", "Almoço", "Lanche", "Jantar"]

// Ecrã "Análise da refeição": fotografia → alimentos estimados → registo nas calorias.
export function AnaliseFoto({ onAddEntry, onClose }) {
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState("")
  const [note, setNote] = useState("")
  const [status, setStatus] = useState("idle")
  const [error, setError] = useState("")
  const [result, setResult] = useState(null)
  const [selected, setSelected] = useState([])
  const [mealType, setMealType] = useState(() => defaultMealType())

  useEffect(() => {
    if (!photo) {
      setPreview("")
      return undefined
    }
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const choosePhoto = (event) => {
    setPhoto(event.target.files?.[0] ?? null)
    setResult(null)
    setError("")
    setStatus("idle")
    event.target.value = ""
  }

  const analyze = async () => {
    if (!photo) return
    setStatus("loading")
    setError("")
    try {
      const analysis = await analyzeMealPhoto(photo, note.trim())
      setResult(analysis)
      setSelected(analysis.items.map(() => true))
      setStatus("done")
    } catch (analysisError) {
      setError(analysisError.message)
      setStatus("error")
    }
  }

  const chosenItems = result ? result.items.filter((_, index) => selected[index]) : []
  const total = roundNutrition(sumNutrition(chosenItems))
  const grams = chosenItems.reduce((sum, item) => sum + item.grams, 0)
  const found = result?.isFood ? result.items.length : 0

  const addToLog = () => {
    onAddEntry({
      name: result.mealName || "Refeição fotografada",
      calories: total.kcal,
      protein: total.protein,
      carbs: total.carbs,
      fat: total.fat,
      type: mealType,
      portion: `${grams} g · estimativa por fotografia`,
      source: "photo",
    })
    onClose()
  }

  const message = status === "loading"
    ? "A olhar para o prato…"
    : result?.isFood
      ? `Encontrei ${found} ${found === 1 ? "alimento" : "alimentos"}. Confirma as doses antes de registar.`
      : result && !result.isFood
        ? `Não encontrei comida nesta fotografia. ${result.notes ?? ""}`
        : photo
          ? "Boa! Se quiseres, deixa uma nota (ex.: dose pequena) e carrega em Analisar."
          : "Tira ou escolhe uma fotografia do prato. Eu estimo os alimentos, as doses e as calorias."

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-cream">
      <ScreenHeader title="Análise da refeição" onBack={onClose} />
      <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-4 pt-1">
        <label htmlFor="meal-photo" className="relative block h-[170px] cursor-pointer overflow-hidden rounded-[22px] border border-sand bg-cream-card">
          {preview
            ? <img src={preview} alt="Fotografia da refeição" className="size-full object-cover" />
            : <span className="flex size-full flex-col items-center justify-center gap-2 text-olive-dark/75"><Camera className="size-8" /><span className="text-[13px] font-bold">Tirar ou escolher fotografia</span></span>}
          {result?.isFood && <Tag tone="accent" className="absolute bottom-3 left-3">Analisado pela Azeitona</Tag>}
          {preview && !result && <span className="absolute bottom-3 right-3 rounded-full bg-cream-card/90 px-3 py-1.5 text-xs font-bold text-olive-deep">Trocar</span>}
        </label>
        <input id="meal-photo" type="file" accept="image/*" capture="environment" onChange={choosePhoto} className="sr-only" />

        <Mascot pose="analise" message={message} />

        {photo && !result && (
          <div className="space-y-2.5">
            <label htmlFor="meal-note" className="sr-only">Nota sobre a refeição</label>
            <input id="meal-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={300} placeholder="Nota opcional (ex.: dose pequena, frito em azeite)" className={fieldClass} />
            <button type="button" onClick={analyze} disabled={status === "loading"} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft disabled:cursor-wait disabled:opacity-70">
              {status === "loading" ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
              {status === "loading" ? "A analisar…" : "Analisar calorias"}
            </button>
          </div>
        )}

        {error && <p className="rounded-2xl bg-danger-bg p-3 text-[13px] text-danger-text">{error}</p>}

        {result?.isFood && (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-[15px] font-bold text-olive-deep">{result.mealName}</p>
              <Tag tone={confidenceTone[result.confidence] ?? "warm"}>Confiança {result.confidence}</Tag>
            </div>
            <Card className="px-3.5">
              <ul>
                {result.items.map((item, index) => (
                  <li key={`${item.name}-${index}`} className={`flex min-h-[56px] items-center gap-3 ${index < result.items.length - 1 ? "border-b border-sand" : ""}`}>
                    <CheckCircle done={selected[index] ?? false} label={`${selected[index] ? "Excluir" : "Incluir"} ${item.name}`} onClick={() => setSelected((current) => current.map((value, position) => (position === index ? !value : value)))} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-olive-deep">{item.name}</p>
                      <p className="truncate text-xs text-olive-dark/75">{item.grams} g · P {Math.round(item.protein)} g · H {Math.round(item.carbs)} g</p>
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-sm font-bold text-olive-deep">{item.kcal} kcal</span>
                  </li>
                ))}
              </ul>
            </Card>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5" role="group" aria-label="Tipo de refeição">
              {typeChips.map((type) => <Chip key={type} selected={mealType === type} onClick={() => setMealType(type)}>{type}</Chip>)}
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-olive-dark/75">Total selecionado</p>
                <p className="font-display text-[26px] font-bold text-olive-deep">{total.kcal} kcal</p>
              </div>
              <p className="text-right text-xs leading-relaxed text-olive-dark/75">P {total.protein} g · H {total.carbs} g<br />G {total.fat} g</p>
            </div>
            {result.notes && <p className="text-xs leading-relaxed text-olive-dark/75">{result.notes}</p>}
          </>
        )}
      </div>

      <div className="flex gap-2.5 px-5 pb-6 pt-2.5">
        {result?.isFood
          ? <button type="button" onClick={addToLog} disabled={chosenItems.length === 0} className="h-14 w-full rounded-[18px] bg-olive text-base font-extrabold text-cream-soft disabled:opacity-50">Registar {total.kcal} kcal</button>
          : <SecondaryButton onClick={onClose} className="h-12 w-full rounded-2xl text-[15px] font-bold">Voltar às calorias</SecondaryButton>}
      </div>
    </div>
  )
}
