import { PERSONAL_SCOPE } from "@/lib/tasks"

export function ScopeLabel({ task }) {
  const personal = task.scope === PERSONAL_SCOPE
  return (
    <span className={`inline-flex max-w-[9rem] shrink-0 truncate rounded-full px-2 py-0.5 text-[10px] font-semibold ${personal ? "bg-olive/12 text-olive-deep" : "bg-terracotta/15 text-terracotta"}`}>
      {task.label}
    </span>
  )
}
