import { useState } from "react"
import { Copy, LogIn, LogOut, Plus, Users } from "lucide-react"
import { Card, SectionTitle, fieldClass } from "@/components/ui"
import { useOrganizations } from "@/lib/hooks/use-organizations"
import { createOrganization, joinOrganization, leaveOrganization } from "@/lib/firebase/organizations"

export function OrganizationsSection({ memberName }) {
  const { organizations, status } = useOrganizations()
  const [newName, setNewName] = useState("")
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [mode, setMode] = useState(null)

  const run = async (action, successText) => {
    setBusy(true)
    setMessage(null)
    try {
      await action()
      setMessage({ tone: "success", text: successText })
      setMode(null)
    } catch (error) {
      setMessage({ tone: "error", text: error.message })
    } finally {
      setBusy(false)
    }
  }

  const create = (event) => {
    event.preventDefault()
    const name = newName.trim()
    if (!name) return
    run(async () => {
      await createOrganization(name.slice(0, 40), memberName)
      setNewName("")
    }, `Organização "${name}" criada. Partilha o código para outras pessoas entrarem.`)
  }

  const join = (event) => {
    event.preventDefault()
    if (!code.trim()) return
    run(async () => {
      await joinOrganization(code, memberName)
      setCode("")
    }, "Entraste na organização. As tarefas partilhadas já aparecem na Agenda.")
  }

  const leave = (organization) => {
    if (!window.confirm(`Sair de "${organization.name}"? Deixas de ver as tarefas partilhadas.`)) return
    run(() => leaveOrganization(organization.id), `Saíste de "${organization.name}".`)
  }

  const copyCode = async (organization) => {
    try {
      await navigator.clipboard.writeText(organization.id)
      setMessage({ tone: "success", text: `Código ${organization.id} copiado.` })
    } catch {
      setMessage({ tone: "error", text: `Não foi possível copiar. O código é ${organization.id}.` })
    }
  }

  const available = status !== "unavailable"

  return (
    <section className="space-y-2">
      <SectionTitle right={available && <button type="button" onClick={() => setMode(mode === "join" ? null : "join")} className="min-h-9 text-[13px] font-bold text-active">Entrar com código</button>}>Organizações</SectionTitle>

      {!available && <p className="rounded-2xl bg-danger-bg p-3 text-xs text-danger-text">As organizações precisam do Firebase configurado no ficheiro .env.</p>}
      {status === "loading" && <p className="text-xs text-olive-dark/75">A carregar organizações…</p>}
      {status === "error" && <p className="rounded-2xl bg-danger-bg p-3 text-xs text-danger-text">Não foi possível carregar as organizações. Confirma que publicaste as regras mais recentes de firestore.rules.</p>}

      {available && (
        <Card className="px-3.5">
          <ul>
            {organizations.map((organization) => {
              const names = Object.values(organization.memberNames ?? {})
              const count = names.length || organization.members?.length || 1
              return (
                <li key={organization.id} className="flex min-h-[60px] items-center gap-3 border-b border-sand">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-block text-green-text"><Users className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-olive-deep">{organization.name}</p>
                    <button type="button" onClick={() => copyCode(organization)} className="flex items-center gap-1 text-xs text-olive-dark/75" aria-label={`Copiar código ${organization.id}`}>
                      {count} {count === 1 ? "membro" : "membros"} · código <span className="font-mono font-bold tracking-wider text-olive-deep">{organization.id}</span><Copy className="size-3" />
                    </button>
                  </div>
                  <button type="button" onClick={() => leave(organization)} disabled={busy} aria-label={`Sair de ${organization.name}`} className="grid size-10 shrink-0 place-items-center rounded-full text-olive-dark/60 hover:bg-danger-bg hover:text-danger-text disabled:opacity-50"><LogOut className="size-4" /></button>
                </li>
              )
            })}
            <li className="py-3">
              {mode === "join" ? (
                <form onSubmit={join} className="flex gap-2">
                  <label htmlFor="organization-code" className="sr-only">Código da organização</label>
                  <input id="organization-code" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Código, ex.: K7M2QX9A" autoCapitalize="characters" autoFocus className={`${fieldClass} font-mono tracking-widest`} />
                  <button type="submit" disabled={busy || !code.trim()} className="flex shrink-0 items-center gap-1.5 rounded-[14px] bg-olive px-3.5 text-[13px] font-bold text-cream-soft disabled:opacity-50"><LogIn className="size-4" />Entrar</button>
                </form>
              ) : mode === "create" ? (
                <form onSubmit={create} className="flex gap-2">
                  <label htmlFor="organization-name" className="sr-only">Nome da organização</label>
                  <input id="organization-name" value={newName} onChange={(event) => setNewName(event.target.value)} maxLength={40} placeholder="Ex.: Casa" autoFocus className={fieldClass} />
                  <button type="submit" disabled={busy || !newName.trim()} className="flex shrink-0 items-center gap-1.5 rounded-[14px] bg-olive px-3.5 text-[13px] font-bold text-cream-soft disabled:opacity-50"><Plus className="size-4" />Criar</button>
                </form>
              ) : (
                <button type="button" onClick={() => setMode("create")} className="flex min-h-9 items-center gap-1.5 text-[13px] font-bold text-active"><Plus className="size-4" />Criar organização</button>
              )}
            </li>
          </ul>
        </Card>
      )}

      {busy && <p className="text-xs text-olive-dark/75">A guardar…</p>}
      {message && <p className={`rounded-2xl p-3 text-xs ${message.tone === "error" ? "bg-danger-bg text-danger-text" : "bg-green-block text-green-text"}`}>{message.text}</p>}
    </section>
  )
}
