import { useState } from "react"
import { Dumbbell, Pencil, Plus, Trash2 } from "lucide-react"
import { Card, Chip, Field, SecondaryButton, Sheet, Tag, fieldClass } from "@/components/ui"
import { Mascot } from "@/components/ui/mascot"
import { muscleGroups, sortExercises } from "@/lib/workouts"

function ExerciseForm({ exercise, onSave, onCancel }) {
  const [name, setName] = useState(exercise.name)
  const [groups, setGroups] = useState(() => (Array.isArray(exercise.groups) ? exercise.groups : [exercise.group ?? "Outro"]))
  const [notes, setNotes] = useState(exercise.notes)
  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    const chosen = groups.length > 0 ? groups : ["Outro"]
    onSave({ ...exercise, name: name.trim(), group: chosen[0], groups: chosen, notes: notes.trim() })
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <Field label="Nome" htmlFor="exercise-name"><input id="exercise-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Agachamento" autoComplete="off" className={fieldClass} /></Field>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-bold text-olive-dark/75">Grupos musculares (podes escolher vários)</span>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Grupo muscular">
          {muscleGroups.map((item) => <Chip key={item} selected={groups.includes(item)} onClick={() => setGroups((current) => (current.includes(item) ? current.filter((name) => name !== item) : [...current, item]))}>{item}</Chip>)}
        </div>
      </div>
      <Field label="Notas (opcional)" htmlFor="exercise-notes"><input id="exercise-notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Ex.: costas direitas, descer devagar" autoComplete="off" className={fieldClass} /></Field>
      <div className="flex gap-2.5">
        <SecondaryButton onClick={onCancel} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Cancelar</SecondaryButton>
        <button type="submit" className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft">Guardar</button>
      </div>
    </form>
  )
}

// Biblioteca de exercícios: criar, editar e apagar. Usa-se nos planos e nos treinos improvisados.
export function ExerciciosSection({ exercises, onSave, onDelete }) {
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState("Todos")
  const sorted = sortExercises(exercises)
  const groups = ["Todos", ...muscleGroups.filter((group) => exercises.some((exercise) => (exercise.groups ?? [exercise.group]).includes(group)))]
  const activeFilter = groups.includes(filter) ? filter : "Todos"
  const visible = sorted.filter((exercise) => activeFilter === "Todos" || (exercise.groups ?? [exercise.group]).includes(activeFilter))

  const create = () => setEditing({ id: `exercise-${Date.now()}`, name: "", group: "Outro", groups: [], notes: "", isNew: true })
  const save = ({ isNew, ...values }) => {
    onSave(values)
    setEditing(null)
  }

  return (
    <div className="space-y-3 px-5 pb-24 pt-1">
      {exercises.length === 0 ? (
        <Mascot pose="exercicio" message="Ainda não tens exercícios." detail="Cria os teus exercícios para os usares nos planos e nos treinos improvisados." />
      ) : (
        <>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5" role="group" aria-label="Filtrar por grupo muscular">
            {groups.map((group) => <Chip key={group} selected={activeFilter === group} onClick={() => setFilter(group)}>{group}</Chip>)}
          </div>
          <Card className="px-3.5">
            <ul>
              {visible.map((exercise, index) => (
                <li key={exercise.id} className={`flex min-h-[60px] items-center gap-3 ${index < visible.length - 1 ? "border-b border-sand" : ""}`}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-block text-green-text"><Dumbbell className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-olive-deep">{exercise.name}</p>
                    {exercise.notes && <p className="truncate text-xs text-olive-dark/75">{exercise.notes}</p>}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">{(exercise.groups ?? [exercise.group]).map((group) => <Tag key={group}>{group}</Tag>)}</div>
                  <button type="button" onClick={() => setEditing(exercise)} aria-label={`Editar ${exercise.name}`} className="grid size-10 shrink-0 place-items-center rounded-full text-olive-deep hover:bg-cream-soft"><Pencil className="size-4" /></button>
                  <button type="button" onClick={() => onDelete(exercise)} aria-label={`Apagar ${exercise.name}`} className="grid size-10 shrink-0 place-items-center rounded-full text-danger-text hover:bg-cream-soft"><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      <div className="pointer-events-none sticky bottom-4 flex justify-end">
        <button type="button" onClick={create} className="pointer-events-auto flex h-[52px] items-center gap-2 rounded-full bg-olive pl-4 pr-5 text-sm font-extrabold text-cream-soft shadow-[0_10px_24px_rgb(var(--c-accent)/0.35)]">
          <Plus className="size-5" strokeWidth={2.6} />Novo exercício
        </button>
      </div>

      {editing && (
        <Sheet title={editing.isNew ? "Novo exercício" : "Editar exercício"} onClose={() => setEditing(null)}>
          <ExerciseForm exercise={editing} onSave={save} onCancel={() => setEditing(null)} />
        </Sheet>
      )}
    </div>
  )
}
