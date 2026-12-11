import { useEffect, useState } from "react"

// Preferência de aparência guardada neste dispositivo: "claro", "escuro" ou "auto" (segue o sistema).
const THEME_KEY = "azeitona-theme"
export const themeOptions = [
  { id: "claro", label: "Claro" },
  { id: "escuro", label: "Escuro" },
  { id: "auto", label: "Automático" },
]

const META_COLORS = { claro: "#F5F1E4", escuro: "#16110E" }

export function isTheme(value) {
  return themeOptions.some((option) => option.id === value)
}

function readTheme() {
  try {
    const value = window.localStorage.getItem(THEME_KEY)
    return isTheme(value) ? value : "auto"
  } catch {
    return "auto"
  }
}

function systemPrefersDark() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false
}

function applyTheme(theme) {
  const dark = theme === "escuro" || (theme === "auto" && systemPrefersDark())
  document.documentElement.classList.toggle("dark", dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? META_COLORS.escuro : META_COLORS.claro)
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => {
    applyTheme(theme)
    try {
      window.localStorage.setItem(THEME_KEY, theme)
    } catch {
    }
    if (theme !== "auto") return undefined
    const media = window.matchMedia?.("(prefers-color-scheme: dark)")
    const onChange = () => applyTheme("auto")
    media?.addEventListener("change", onChange)
    return () => media?.removeEventListener("change", onChange)
  }, [theme])

  return [theme, setTheme]
}
