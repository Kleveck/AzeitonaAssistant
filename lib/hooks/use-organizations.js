import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/firebase/auth"
import { firebaseEnabled } from "@/lib/firebase/firebase"
import { subscribeOrganizations } from "@/lib/firebase/organizations"

export function useOrganizations() {
  const [state, setState] = useState({
    organizations: [],
    status: firebaseEnabled ? "loading" : "unavailable",
    uid: null,
  })

  useEffect(() => {
    if (!firebaseEnabled) return undefined

    let active = true
    let unsubscribe = () => {}

    getCurrentUser()
      .then((user) => {
        if (!active) return
        unsubscribe = subscribeOrganizations(
          user.uid,
          (organizations) => setState({
            organizations: organizations.sort((a, b) => a.name.localeCompare(b.name, "pt-PT")),
            status: "ready",
            uid: user.uid,
          }),
          () => setState((current) => ({ ...current, status: "error", uid: user.uid })),
        )
      })
      .catch(() => {
        if (active) setState((current) => ({ ...current, status: "error" }))
      })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  return state
}
