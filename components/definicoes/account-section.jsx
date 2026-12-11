import { Card, PrimaryButton, SecondaryButton, SectionTitle } from "@/components/ui"
import { accountLabel, hasAccount, signOutAccount } from "@/lib/firebase/auth"
import { firebaseEnabled } from "@/lib/firebase/firebase"
import { useAuth } from "@/lib/hooks/use-auth"
import { clearLocalData } from "@/lib/session"

// Os dados ficam ligados à conta. Entrar com a mesma conta no telemóvel e no browser mostra o mesmo.
export function AccountSection() {
  const { user } = useAuth()

  if (!firebaseEnabled) return null

  // Volta ao ecrã de login (a sessão anónima mantém-se e os dados passam para a conta nova).
  const openLogin = () => {
    try {
      window.localStorage.removeItem("azeitona-skip-login")
    } catch {
    }
    window.location.reload()
  }

  const signOut = async () => {
    if (!window.confirm("Terminar sessão? Os dados continuam guardados na conta e saem deste dispositivo.")) return
    await signOutAccount()
    clearLocalData()
    window.location.reload()
  }

  return (
    <section className="space-y-2">
      <SectionTitle>Conta</SectionTitle>
      <Card className="space-y-3 p-3.5">
        {hasAccount(user) ? (
          <>
            <p className="text-sm text-olive-deep">Sessão iniciada como <strong className="break-all">{accountLabel(user)}</strong>. Os teus dados sincronizam entre todos os dispositivos onde entrares com esta conta.</p>
            <SecondaryButton onClick={signOut} className="w-full">Terminar sessão</SecondaryButton>
          </>
        ) : (
          <>
            <p className="text-sm text-olive-deep">Sem conta, os dados ficam só neste dispositivo. Entra ou cria uma conta para usares o mesmo no telemóvel e no browser.</p>
            <PrimaryButton onClick={openLogin} className="w-full">Entrar ou criar conta</PrimaryButton>
          </>
        )}
      </Card>
    </section>
  )
}
