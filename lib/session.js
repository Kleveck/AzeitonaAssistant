import { initialProfile } from "@/lib/data/azeitona-data"

// Escolhas da sessão guardadas neste dispositivo.
const SKIP_LOGIN_KEY = "azeitona-skip-login"
const PROFILE_KEY = "azeitona-profile"
const KEEP_KEYS = ["azeitona-theme"]

export function loginSkipped() {
  try {
    return window.localStorage.getItem(SKIP_LOGIN_KEY) === "true"
  } catch {
    return false
  }
}

export function skipLogin() {
  try {
    window.localStorage.setItem(SKIP_LOGIN_KEY, "true")
  } catch {
  }
}

// Numa conta nova, o perfil local é o primeiro a ser enviado para o Firestore.
export function setLocalProfileName(name) {
  const clean = (name ?? "").trim().split(/\s+/)[0]
  if (!clean) return
  try {
    const stored = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "null") ?? initialProfile
    if (stored.name && stored.name !== initialProfile.name) return
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...stored, name: clean }))
  } catch {
  }
}

// Ao terminar sessão, apaga os dados da conta guardados neste dispositivo (fica só o tema).
export function clearLocalData() {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith("azeitona-") && !KEEP_KEYS.includes(key))
      .forEach((key) => window.localStorage.removeItem(key))
  } catch {
  }
}
