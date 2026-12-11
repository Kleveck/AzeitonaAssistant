import { useEffect, useMemo, useState } from "react"
import { initialProfile, initialTasks } from "@/lib/data/azeitona-data"
import { deleteOrganizationTask, saveOrganizationTask, subscribeOrganizationTasks } from "@/lib/firebase/organizations"
import { currentOccurrence, isRecurring, toggleOccurrenceDone } from "@/lib/recurrence"
import { DEFAULT_TASK_DURATION, PERSONAL_LABEL, PERSONAL_SCOPE, normalizeTask } from "@/lib/tasks"
import { toDateKey } from "@/lib/utils/dates"
import { createId } from "@/lib/utils/ids"
import { useFirebaseStorage } from "./use-firebase-storage"
import { useOrganizations } from "./use-organizations"

function taskFields(task) {
  return {
    title: task.title,
    detail: task.detail ?? "",
    date: task.date ?? "",
    time: task.time ?? "",
    duration: Number(task.duration) || DEFAULT_TASK_DURATION,
    done: Boolean(task.done),
    remind: Boolean(task.remind),
    recurrence: task.recurrence ?? "none",
    doneDates: task.doneDates ?? [],
  }
}

// Junta as tarefas pessoais (guardadas por utilizador) com as tarefas de cada organização
// a que o utilizador pertence. Cada tarefa recebe `scope` (personal ou id da organização) e `label`.
export function useTasks() {
  const [personalTasks, setPersonalTasks] = useFirebaseStorage("tasks", initialTasks)
  const [profile] = useFirebaseStorage("profile", initialProfile)
  const { organizations, status: organizationsStatus, uid } = useOrganizations()
  const [organizationTasks, setOrganizationTasks] = useState({})
  const [error, setError] = useState("")

  useEffect(() => {
    if (personalTasks.some((task) => typeof task.date !== "string")) {
      setPersonalTasks((items) => items.map(normalizeTask))
    }
  }, [personalTasks, setPersonalTasks])

  const organizationIds = organizations.map((organization) => organization.id).join("|")

  useEffect(() => {
    if (!organizationIds) return undefined
    const unsubscribers = organizationIds.split("|").map((organizationId) => subscribeOrganizationTasks(
      organizationId,
      (items) => setOrganizationTasks((current) => ({ ...current, [organizationId]: items })),
      () => setError("Não foi possível carregar as tarefas partilhadas."),
    ))
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
  }, [organizationIds])

  const tasks = useMemo(() => [
    ...personalTasks.map((task) => ({ ...normalizeTask(task), scope: PERSONAL_SCOPE, label: PERSONAL_LABEL })),
    ...organizations.flatMap((organization) => (organizationTasks[organization.id] ?? []).map((task) => ({
      ...task,
      scope: organization.id,
      label: organization.name,
    }))),
  ], [organizationTasks, organizations, personalTasks])

  const deleteTask = (task) => {
    setError("")
    if (task.scope === PERSONAL_SCOPE) {
      setPersonalTasks((items) => items.filter((item) => item.id !== task.id))
      return
    }
    deleteOrganizationTask(task.scope, task.id).catch(() => setError("Não foi possível apagar a tarefa partilhada."))
  }

  const saveTask = (values) => {
    const id = values.id ?? createId("task")
    const previous = values.id ? tasks.find((task) => task.id === values.id) : null
    const scope = values.scope ?? PERSONAL_SCOPE
    const fields = taskFields({ ...previous, ...values })
    setError("")

    if (previous && previous.scope !== scope) deleteTask(previous)

    if (scope === PERSONAL_SCOPE) {
      setPersonalTasks((items) => items.some((item) => item.id === id)
        ? items.map((item) => (item.id === id ? { ...item, ...fields } : item))
        : [...items, { id, ...fields }])
    } else {
      saveOrganizationTask(scope, id, {
        ...fields,
        createdBy: (previous?.scope === scope && previous.createdBy) || uid || "",
        createdByName: (previous?.scope === scope && previous.createdByName) || profile.name,
        updatedAt: Date.now(),
      }).catch(() => setError("Não foi possível guardar a tarefa partilhada."))
    }
    return id
  }

  const findBase = (task) => tasks.find((item) => item.id === task.id && item.scope === task.scope) ?? task

  // Para tarefas repetidas, marca só a ocorrência do dia (task.date) como feita.
  const toggleTask = (task) => {
    if (!isRecurring(task)) return saveTask({ ...task, done: !task.done })
    const base = findBase(task)
    return saveTask({ ...base, doneDates: toggleOccurrenceDone(base, task.date) })
  }

  // Uma entrada por tarefa repetida (a ocorrência atual), para listas e avisos.
  const todayKey = toDateKey()
  const listTasks = useMemo(() => tasks.map((task) => currentOccurrence(task, todayKey)), [tasks, todayKey])

  // Só depois de as tarefas partilhadas chegarem é seguro sincronizar com o Google (senão pareciam apagadas).
  const loaded = organizationsStatus === "unavailable" || (organizationsStatus === "ready" && organizations.every((organization) => organizationTasks[organization.id]))

  return { tasks, listTasks, findBase, loaded, organizations, organizationsStatus, error, saveTask, deleteTask, toggleTask }
}
