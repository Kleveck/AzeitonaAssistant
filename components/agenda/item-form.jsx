import { useState } from "react"
import { Utensils } from "lucide-react"
import { MascotImage } from "@/components/ui/mascot"
import { TimeField } from "@/components/ui/time-field"
import { Toggle } from "@/components/ui/toggle"
import { Chip, Field, SecondaryButton, fieldClass } from "@/components/ui"
import { initialMealPlan } from "@/lib/data/azeitona-data"
import { features } from "@/lib/features"
import { useSharedStorage } from "@/lib/hooks/use-shared-storage"
import { recurrenceOptions } from "@/lib/recurrence"
import { DEFAULT_TASK_DURATION, PERSONAL_LABEL, PERSONAL_SCOPE } from "@/lib/tasks"
import { formatDuration, fromDateKey, toDateKey, weekDays, weekdayIndex } from "@/lib/utils/dates"

const durationOptions = [15, 30, 45, 60, 90, 120, 180]
const eventTypes = ["Pessoal", "Compromisso", "Saúde", "Refeição", "Treino"]

function recurrenceHint(values) {
  if (!values.date) return "Escolhe a data em que a repetição começa."
  const date = fromDateKey(values.date)
  if (values.recurrence === "daily") return "Repete-se todos os dias a partir da data escolhida."
  if (values.recurrence === "weekly") return `Repete-se todas as semanas, ao dia ${weekDays[weekdayIndex(date)].label.toLowerCase()}.`
  return `Repete-se todos os meses, no dia ${date.getDate()}${date.getDate() > 28 ? " (ou no último dia do mês)" : ""}.`
}

// Formulário único para criar/editar tarefas e eventos (abre num painel).
export function ItemForm({ kind, onKindChange, mode, initialValues, organizations, onSubmit, onCancel }) {
  const isTask = kind === "task"
  const [values, setValues] = useState(() => ({
    title: "",
    detail: "",
    date: toDateKey(),
    time: "",
    duration: isTask ? DEFAULT_TASK_DURATION : 60,
    scope: PERSONAL_SCOPE,
    type: "Pessoal",
    recurrence: "none",
    remind: true,
    ...initialValues,
  }))
  const [error, setError] = useState("")
  const [recipes] = useSharedStorage("meals", initialMealPlan, "meals")
  const [pickingRecipe, setPickingRecipe] = useState(false)
  const set = (field, value) => setValues((current) => ({ ...current, [field]: value }))
  const update = (field) => (event) => set(field, event.target.value)

  const scopeMissing = values.scope !== PERSONAL_SCOPE && !organizations.some((organization) => organization.id === values.scope)
  const types = eventTypes.includes(values.type) ? eventTypes : [...eventTypes, values.type]

  const submit = (event) => {
    event.preventDefault()
    if (!values.title.trim()) return setError(isTask ? "Indica um título para a tarefa." : "Indica um título para o evento.")
    if (!isTask && !values.date) return setError("Escolhe a data do evento.")
    if (values.recurrence && values.recurrence !== "none" && !values.date) return setError("Escolhe a data em que a repetição começa.")
    onSubmit({ ...values, title: values.title.trim(), detail: (values.detail ?? "").trim(), duration: Number(values.duration) || DEFAULT_TASK_DURATION })
  }

  const submitLabel = mode === "edit" ? "Guardar" : isTask ? "Criar tarefa" : "Criar evento"

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      {mode !== "edit" && (
        <div role="group" aria-label="Tipo" className="flex gap-1 rounded-[14px] bg-cream p-1">
          {[{ id: "task", label: "Tarefa" }, { id: "event", label: "Evento" }].map((option) => (
            <button key={option.id} type="button" aria-pressed={kind === option.id} onClick={() => onKindChange(option.id)} className={`min-h-[38px] flex-1 rounded-[10px] text-[13px] ${kind === option.id ? "bg-olive font-bold text-cream-soft" : "font-semibold text-olive-dark/75"}`}>
              {option.label}
            </button>
          ))}
        </div>
      )}

      <Field label="Título" htmlFor="item-title">
        <input id="item-title" value={values.title} onChange={update("title")} placeholder={isTask ? "Ex.: Comprar areia da Azeitona" : "Ex.: Consulta no dentista"} autoFocus className={fieldClass} />
      </Field>

      {isTask && mode !== "edit" && features.alimentacao && (
        <div className="-mt-1.5 space-y-2">
          <button type="button" onClick={() => setPickingRecipe((open) => !open)} aria-expanded={pickingRecipe} className="flex h-9 items-center gap-1.5 rounded-full border border-sand bg-cream-card px-3.5 text-[13px] font-bold text-olive-deep">
            <Utensils className="size-4" />Cozinhar refeição
          </button>
          {pickingRecipe && (
            recipes.length === 0 ? (
              <p className="rounded-2xl bg-cream p-3 text-xs text-olive-dark/75">Ainda não tens receitas. Cria-as em Alimentação › Receitas.</p>
            ) : (
              <ul className="max-h-44 overflow-y-auto rounded-2xl bg-cream px-3">
                {recipes.map((recipe, index) => (
                  <li key={recipe.id} className={index < recipes.length - 1 ? "border-b border-sand" : ""}>
                    <button type="button" onClick={() => { set("title", `Cozinhar ${recipe.meal}`); setPickingRecipe(false) }} className="flex min-h-[44px] w-full items-center text-left text-sm font-semibold text-olive-deep">{recipe.meal}</button>
                  </li>
                ))}
              </ul>
            )
          )}
        </div>
      )}

      {isTask && (
        <Field label="Descrição" htmlFor="item-detail">
          <input id="item-detail" value={values.detail} onChange={update("detail")} placeholder="Notas opcionais" className={fieldClass} />
        </Field>
      )}

      <div className="grid grid-cols-[1.45fr_1fr_1fr] gap-2">
        <Field label="Data" htmlFor="item-date"><input id="item-date" type="date" value={values.date} onChange={update("date")} className={`${fieldClass} px-2.5`} /></Field>
        <Field label="Hora" htmlFor="item-time"><TimeField id="item-time" value={values.time} onChange={(time) => set("time", time)} allowEmpty className={`${fieldClass} px-2.5 text-left`} /></Field>
        <Field label="Duração" htmlFor="item-duration">
          <select id="item-duration" value={values.duration} onChange={update("duration")} disabled={!values.time} className={`${fieldClass} px-2.5`}>
            {durationOptions.map((minutes) => <option key={minutes} value={minutes}>{formatDuration(minutes)}</option>)}
          </select>
        </Field>
      </div>
      {!values.time && <p className="-mt-1.5 text-xs text-olive-dark/75">{isTask ? "Sem hora, a tarefa aparece no fim do dia." : "Sem hora, o evento ocupa o dia inteiro."}</p>}

      {isTask ? (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-olive-dark/75">Para quem</span>
          <div className="flex flex-wrap gap-2">
            <Chip selected={values.scope === PERSONAL_SCOPE} onClick={() => set("scope", PERSONAL_SCOPE)}>{PERSONAL_LABEL}</Chip>
            {organizations.map((organization) => <Chip key={organization.id} selected={values.scope === organization.id} onClick={() => set("scope", organization.id)}>{organization.name}</Chip>)}
            {scopeMissing && <Chip selected>{values.label ?? "Organização"}</Chip>}
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-olive-dark/75">Tipo</span>
            <div className="flex flex-wrap gap-2">{types.map((type) => <Chip key={type} selected={values.type === type} onClick={() => set("type", type)}>{type}</Chip>)}</div>
          </div>
        </>
      )}

      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-olive-dark/75">Repetir</span>
        <div className="flex flex-wrap gap-2">{recurrenceOptions.map((option) => <Chip key={option.id} selected={(values.recurrence ?? "none") === option.id} onClick={() => set("recurrence", option.id)}>{option.label}</Chip>)}</div>
        {values.recurrence && values.recurrence !== "none" && <p className="text-xs text-olive-dark/75">{recurrenceHint(values)}</p>}
      </div>

      <div className={`flex items-center gap-2.5 rounded-[14px] bg-cream px-3 py-2.5 ${values.time ? "" : "opacity-60"}`}>
        <MascotImage pose="tarefas" alt="" className="-my-1.5 h-[42px] w-[34px] shrink-0" />
        <span className="flex-1 text-[13px] text-olive-deep">{values.time ? "Aviso-te 15 min antes." : "Com hora definida, aviso-te 15 min antes."}</span>
        <Toggle checked={Boolean(values.remind) && Boolean(values.time)} onChange={(value) => set("remind", value)} label="Lembrete 15 minutos antes" />
      </div>

      {error && <p className="text-xs font-bold text-danger-text">{error}</p>}

      <div className="flex gap-2.5 pt-1">
        <SecondaryButton onClick={onCancel} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Cancelar</SecondaryButton>
        <button type="submit" className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft">{submitLabel}</button>
      </div>
    </form>
  )
}

