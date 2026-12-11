import { useState } from "react"
import { BriefcaseBusiness, ExternalLink, Search } from "lucide-react"
import { Mascot } from "@/components/ui/mascot"
import { ScreenHeader } from "@/components/layout/screen-header"
import { jobSearches } from "@/lib/api/job-search-config"
import { searchJobs } from "@/lib/api/job-search"

export function EmpregoScreen({ onBack }) {
  const [activeSearch, setActiveSearch] = useState(jobSearches[0].id)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const activeResults = results.find((search) => search.id === activeSearch)
  const currentSearch = jobSearches.find((search) => search.id === activeSearch)

  const runSearch = async () => {
    setLoading(true)
    setError("")

    try {
      setResults(await searchJobs(jobSearches))
    } catch (searchError) {
      setError(searchError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-full flex-col bg-cream">
      <ScreenHeader title="Emprego" onBack={onBack} />
      <div className="flex-1 overflow-y-auto p-5 pb-8">
        <div className="space-y-4">
          <Mascot
            pose="tip"
            message="Vamos encontrar a próxima oportunidade."
            detail="As pesquisas estão definidas no código da aplicação."
          />

          <section className="rounded-3xl border border-sand/60 bg-cream-card p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-olive/12 text-olive">
                <BriefcaseBusiness className="size-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-olive-deep">Pesquisa de emprego</h2>
                <p className="mt-1 text-xs leading-relaxed text-olive-dark/70">
                  Executa as três pesquisas e consulta os resultados separados por aba.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={runSearch}
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-olive px-4 py-3 text-sm font-semibold text-cream-soft transition-colors hover:bg-olive-dark disabled:cursor-wait disabled:opacity-60"
            >
              <Search className="size-4" />
              {loading ? "A procurar..." : "Procurar ofertas"}
            </button>
          </section>

          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-beige/60 p-1" role="tablist" aria-label="Pesquisas de emprego">
            {jobSearches.map((search) => (
              <button
                key={search.id}
                type="button"
                role="tab"
                aria-selected={activeSearch === search.id}
                onClick={() => setActiveSearch(search.id)}
                className={`min-w-0 rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${activeSearch === search.id ? "bg-cream-card text-olive-deep shadow-sm" : "text-olive-dark/60"}`}
              >
                <span className="block truncate">{search.label}</span>
              </button>
            ))}
          </div>

          <section className="rounded-3xl border border-sand/60 bg-cream-card p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-olive-dark/60">Pesquisa ativa</p>
            <h2 className="mt-1 text-lg font-semibold text-olive-deep">{currentSearch.query}</h2>
            {error && <p className="mt-3 rounded-xl bg-terracotta/10 p-3 text-xs text-terracotta">{error}</p>}
            {!activeResults && !error && <p className="mt-4 text-sm text-olive-dark/70">Carrega no botão acima para procurar ofertas.</p>}
            {activeResults?.results?.length > 0 && (
              <ul className="mt-4 space-y-3">
                {activeResults.results.map((result) => (
                  <li key={result.id} className="rounded-2xl bg-cream-soft p-3">
                    <a href={result.url} target="_blank" rel="noreferrer" className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-olive-deep">{result.title}</p>
                        <p className="mt-1 text-xs text-olive-dark/65">{result.company}{result.location ? ` · ${result.location}` : ""}</p>
                      </div>
                      <ExternalLink className="size-4 shrink-0 text-olive" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
