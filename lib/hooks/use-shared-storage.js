import { useCallback, useEffect, useRef, useState } from "react"
import { doc, onSnapshot, setDoc } from "firebase/firestore"
import { getCurrentUser } from "@/lib/firebase/auth"
import { db, firebaseEnabled } from "@/lib/firebase/firebase"
import { mirrorAdditions } from "@/lib/shared-mirror"
import { useFirebaseStorage } from "./use-firebase-storage"

// O que cada utilizador escolheu partilhar e com que organização (uma por tipo de dados).
export const defaultSharing = { shopping: null, meals: null }
export const sharedKinds = [
  { id: "shopping", label: "Compras", detail: "Cestos e compras anteriores" },
  { id: "meals", label: "Receitas e refeições", detail: "As receitas e o plano de refeições" },
]

export function useSharing() {
  return useFirebaseStorage("sharing", defaultSharing)
}

// Como useFirebaseStorage, mas se `kind` estiver partilhado com uma organização os dados
// vivem em organizations/{id}/data/{key} e todos os membros veem e editam a mesma lista.
// Sem partilha (ou se a organização deixar de estar acessível) usa os dados pessoais.
export function useSharedStorage(key, initialValue, kind) {
  const [sharing] = useSharing()
  const [personal, setPersonal, personalStatus] = useFirebaseStorage(key, initialValue)
  const requested = firebaseEnabled ? sharing?.[kind] ?? null : null
  const [remote, setRemote] = useState({ orgId: null, ready: false, failed: false, value: initialValue })
  const current = remote.orgId === requested ? remote : { orgId: requested, ready: false, failed: false, value: initialValue }
  const latest = useRef(current)
  latest.current = current
  const personalRef = useRef(personal)
  personalRef.current = personal

  useEffect(() => {
    if (!requested) return undefined
    let active = true
    let unsubscribe = () => {}
    const fail = () => active && setRemote({ orgId: requested, ready: true, failed: true, value: initialValue })

    getCurrentUser().then((user) => {
      if (!active) return
      const ref = doc(db, "organizations", requested, "data", key)
      unsubscribe = onSnapshot(ref, (snapshot) => {
        if (!active) return
        if (snapshot.exists()) {
          setRemote({ orgId: requested, ready: true, failed: false, value: snapshot.data().value })
          return
        }
        // Primeira pessoa a partilhar: leva os dados pessoais para a organização.
        const seed = personalRef.current
        const hasData = Array.isArray(seed) ? seed.length > 0 : Boolean(seed)
        if (hasData && user) setDoc(ref, { value: seed, updatedAt: Date.now() }).catch(() => {})
        setRemote({ orgId: requested, ready: true, failed: false, value: hasData ? seed : initialValue })
      }, fail)
    }).catch(fail)

    return () => {
      active = false
      unsubscribe()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested, key])

  const setShared = useCallback((update) => {
    const state = latest.current
    if (!state.ready || state.failed) return
    const next = typeof update === "function" ? update(state.value) : update
    latest.current = { ...state, value: next }
    setRemote({ ...state, value: next })
    setDoc(doc(db, "organizations", state.orgId, "data", key), { value: next, updatedAt: Date.now() }).catch(() => {})
    // O que é acrescentado à organização também fica nos dados pessoais.
    setPersonal((mine) => mirrorAdditions(state.value, next, mine))
  }, [key, setPersonal])

  if (requested && !current.failed) {
    return [current.value, setShared, current.ready ? "sincronizado" : "a sincronizar", requested]
  }
  return [personal, setPersonal, personalStatus, null]
}
