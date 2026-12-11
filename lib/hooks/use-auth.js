import { useEffect, useState } from "react"
import { onAuthStateChanged } from "firebase/auth"
import { auth, firebaseEnabled } from "@/lib/firebase/firebase"

// Estado da sessão Firebase: "loading" até a sessão guardada ser restaurada.
export function useAuth() {
  const [state, setState] = useState({ status: firebaseEnabled ? "loading" : "ready", user: null })

  useEffect(() => {
    if (!firebaseEnabled) return undefined
    return onAuthStateChanged(auth, (user) => setState({ status: "ready", user }))
  }, [])

  return state
}
