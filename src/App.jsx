import { useState } from "react"
import { BottomNav } from "@/components/layout/bottom-nav"
import { InicioScreen } from "@/components/inicio/inicio-screen"
import { AlimentacaoScreen } from "@/components/alimentacao/alimentacao-screen"
import { ExercicioScreen } from "@/components/exercicio/exercicio-screen"
import { EmpregoScreen } from "@/components/emprego/emprego-screen"
import { AgendaScreen } from "@/components/agenda/agenda-screen"
import { DefinicoesScreen } from "@/components/definicoes/definicoes-screen"
import { EmDesenvolvimento } from "@/components/ui/em-desenvolvimento"
import { ThemeSync } from "@/components/layout/theme-sync"
import { SampleDataCleanup } from "@/components/layout/sample-data-cleanup"
import { SplashScreen } from "@/components/layout/splash-screen"
import { LoginScreen } from "@/components/login/login-screen"
import { features } from "@/lib/features"
import { hasAccount } from "@/lib/firebase/auth"
import { firebaseEnabled } from "@/lib/firebase/firebase"
import { useAuth } from "@/lib/hooks/use-auth"
import { loginSkipped } from "@/lib/session"
import { useTheme } from "@/lib/hooks/use-theme"

export default function Page() {
  const [tab, setTab] = useState("inicio")
  const [theme, setTheme] = useTheme()
  const openSettings = () => setTab("definicoes")
  const { status, user } = useAuth()
  const [skipped, setSkipped] = useState(loginSkipped)
  const gate = !firebaseEnabled || hasAccount(user) || skipped ? "app" : status === "loading" ? "loading" : "login"

  return (
    <main className="flex min-h-dvh w-full justify-center bg-beige sm:py-6">
      <div className="relative flex h-dvh w-full max-w-md flex-col overflow-hidden bg-cream shadow-xl sm:h-[calc(100dvh-3rem)] sm:max-h-[900px] sm:rounded-[2.5rem] sm:border-8 sm:border-sand">
        <SplashScreen />
        {gate === "loading" && (
          <div className="grid flex-1 place-items-center">
            <img src="/mascot/busto.png" alt="A carregar" className="size-24 animate-pulse object-contain" />
          </div>
        )}
        {gate === "login" && (
          <div className="flex-1 overflow-y-auto">
            <LoginScreen onSkip={() => setSkipped(true)} />
          </div>
        )}
        {gate === "app" && <div className="flex-1 overflow-y-auto">
          {tab === "inicio" && <InicioScreen onOpenSettings={openSettings} onNavigate={setTab} />}
          {tab === "alimentacao" && (features.alimentacao
            ? <AlimentacaoScreen />
            : <EmDesenvolvimento title="Alimentação" pose="refeicoes" detail="Compras, receitas, refeições e calorias estão a ser afinadas. Em breve estarão disponíveis." />)}
          {tab === "exercicio" && (features.exercicio
            ? <ExercicioScreen />
            : <EmDesenvolvimento title="Treino" pose="exercicio" detail="O plano e o registo de treinos estão a ser afinados. Em breve estarão disponíveis." />)}
          {features.emprego && tab === "emprego" && <EmpregoScreen />}
          {tab === "agenda" && <AgendaScreen onOpenSettings={openSettings} />}
          {tab === "definicoes" && <DefinicoesScreen onBack={() => setTab("inicio")} theme={theme} onThemeChange={setTheme} />}
        </div>}
        {gate === "app" && <SampleDataCleanup />}
        {gate === "app" && <BottomNav active={tab} onChange={setTab} />}
        {gate === "app" && firebaseEnabled && <ThemeSync theme={theme} onThemeChange={setTheme} />}
      </div>
    </main>
  )
}
