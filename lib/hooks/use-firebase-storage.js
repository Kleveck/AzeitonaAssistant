import { useEffect, useRef, useState } from "react"
import { doc, onSnapshot, setDoc } from "firebase/firestore"
import { onAuthStateChanged } from "firebase/auth"
import { getCurrentUser } from "@/lib/firebase/auth"
import { auth, db, firebaseEnabled } from "@/lib/firebase/firebase"
import { useLocalStorage } from "./use-local-storage"

// Guarda no dispositivo (localStorage) e sincroniza com o Firestore em tempo real:
// alterações feitas noutro dispositivo aparecem aqui sem recarregar.
export function useFirebaseStorage(key, initialValue) {
  const [value, setValue] = useLocalStorage(`azeitona-${key}`, initialValue)
  const [remoteReady, setRemoteReady] = useState(!firebaseEnabled)
  const [syncStatus, setSyncStatus] = useState(firebaseEnabled ? "a sincronizar" : "apenas local")
  // Último valor (em JSON) que sabemos estar no servidor; evita ecos e escritas repetidas.
  const lastRemote = useRef(null)

  useEffect(() => {
    if (!firebaseEnabled) return undefined

    let unsubscribeSnapshot = () => {}

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeSnapshot()
      if (!user) {
        getCurrentUser().catch(() => setRemoteReady(true))
        return
      }
      lastRemote.current = null
      unsubscribeSnapshot = onSnapshot(
        doc(db, "users", user.uid, "data", key),
        (snapshot) => {
          if (snapshot.exists()) {
            const remote = snapshot.data().value
            const json = JSON.stringify(remote)
            // Ignora o eco das nossas próprias escritas ainda por confirmar.
            if (json !== lastRemote.current && !snapshot.metadata.hasPendingWrites) {
              lastRemote.current = json
              setValue(remote)
            }
            if (!snapshot.metadata.fromCache) setSyncStatus("sincronizado")
          }
          setRemoteReady(true)
        },
        () => {
          setSyncStatus("pendente")
          setRemoteReady(true)
        },
      )
    })

    return () => {
      unsubscribeSnapshot()
      unsubscribeAuth()
    }
  }, [key, setValue])

  useEffect(() => {
    if (!firebaseEnabled || !remoteReady) return undefined

    let active = true
    const sync = async (user) => {
      if (!user || !active) return
      const json = JSON.stringify(value)
      if (json === lastRemote.current) return
      try {
        await setDoc(doc(db, "users", user.uid, "data", key), { value, updatedAt: Date.now() })
        lastRemote.current = json
        if (active) setSyncStatus("sincronizado")
      } catch {
        if (active) setSyncStatus("pendente")
      }
    }
    const unsubscribe = onAuthStateChanged(auth, sync)
    const retrySync = () => sync(auth.currentUser)
    window.addEventListener("online", retrySync)

    return () => {
      active = false
      unsubscribe()
      window.removeEventListener("online", retrySync)
    }
  }, [key, remoteReady, value])

  return [value, setValue, syncStatus]
}
