export const jobSearches = [
  {
    id: "developer-finalista",
    label: "Developer",
    query: "Developer finalista Engenharia Informática Coimbra remoto",
    sites: ["LinkedIn", "Indeed", "Net-Empregos"],
  },
  {
    id: "helpdesk-coimbra",
    label: "Helpdesk",
    query: "Helpdesk Coimbra",
    sites: ["LinkedIn", "Indeed", "Net-Empregos"],
  },
  {
    id: "part-time-coimbra",
    label: "Part-time",
    query: "Part-time Coimbra",
    sites: ["LinkedIn", "Indeed", "Net-Empregos"],
  },
]

export const jobSiteSearchUrls = {
  LinkedIn: (query) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(query)}`,
  Indeed: (query) => `https://pt.indeed.com/jobs?q=${encodeURIComponent(query)}`,
  "Net-Empregos": (query) => `https://www.net-empregos.com/pesquisa-empregos.asp?chaves=${encodeURIComponent(query)}`,
}
