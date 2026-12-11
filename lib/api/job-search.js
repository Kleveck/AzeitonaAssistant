import { jobSiteSearchUrls } from "./job-search-config"

export async function searchJobs(searches) {
  const endpoint = import.meta.env.VITE_JOB_SEARCH_API_URL

  if (!endpoint) {
    return searches.map((search) => ({
      ...search,
      results: search.sites.map((site) => ({
        id: `${search.id}-${site}`,
        title: `Pesquisar no ${site}`,
        company: site,
        location: "Pesquisa externa",
        url: jobSiteSearchUrls[site](search.query),
        external: true,
      })),
    }))
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ searches }),
  })

  if (!response.ok) {
    throw new Error("Não foi possível obter resultados de emprego.")
  }

  return response.json()
}
