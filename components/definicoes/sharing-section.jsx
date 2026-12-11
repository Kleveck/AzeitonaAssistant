import { useEffect } from "react"
import { Card, SectionTitle } from "@/components/ui"
import { sharedKinds, useSharing } from "@/lib/hooks/use-shared-storage"
import { useOrganizations } from "@/lib/hooks/use-organizations"

// Escolhe que áreas são partilhadas com cada organização. Cada área só pode estar numa organização.
export function SharingSection() {
  const { organizations, status } = useOrganizations()
  const [sharing, setSharing] = useSharing()

  // Se saíste de uma organização, deixa de partilhar com ela.
  useEffect(() => {
    if (status !== "ready") return
    const ids = new Set(organizations.map((organization) => organization.id))
    if (sharedKinds.some((kind) => sharing[kind.id] && !ids.has(sharing[kind.id]))) {
      setSharing((current) => Object.fromEntries(Object.entries(current).map(([kind, id]) => [kind, id && ids.has(id) ? id : null])))
    }
  }, [organizations, setSharing, sharing, status])

  if (status !== "ready" || organizations.length === 0) return null

  const toggle = (kind, organizationId) => setSharing((current) => ({ ...current, [kind]: current[kind] === organizationId ? null : organizationId }))

  return (
    <section className="space-y-2">
      <SectionTitle>Partilhar na organização</SectionTitle>
      <Card className="space-y-3 p-3.5">
        <p className="text-xs text-olive-dark">Marca o que queres partilhar. Os membros veem e editam a mesma lista. Ao desmarcar, voltas aos teus dados pessoais, que ficam guardados. Cada área só pode ser partilhada com uma organização.</p>
        {organizations.map((organization) => (
          <div key={organization.id}>
            <p className="text-sm font-semibold text-olive-deep">{organization.name}</p>
            <ul>
              {sharedKinds.map((kind) => (
                <li key={kind.id}>
                  <label className="flex min-h-12 items-center gap-3 text-sm text-olive-deep">
                    <input type="checkbox" checked={sharing[kind.id] === organization.id} onChange={() => toggle(kind.id, organization.id)} className="size-5" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{kind.label}</span>
                      <span className="block text-xs text-olive-dark/75">{kind.detail}{sharing[kind.id] && sharing[kind.id] !== organization.id ? " · partilhado com outra organização" : ""}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Card>
    </section>
  )
}
