import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Segmented } from "@/components/ui/segmented"
import { Field, fieldClass } from "@/components/ui"
import { createAccount, resetPassword, signInWithAccount, signInWithGoogle } from "@/lib/firebase/auth"
import { setLocalProfileName, skipLogin } from "@/lib/session"

const modes = [
  { id: "entrar", label: "Entrar" },
  { id: "criar", label: "Criar conta" },
]

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

// Primeiro ecrã da app: entrar, criar conta, Google ou continuar sem conta.
export function LoginScreen({ onSkip }) {
  const [mode, setMode] = useState("entrar")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const creating = mode === "criar"

  // Depois de entrar, recarrega para os dados passarem a ser os da conta.
  const finish = () => window.location.reload()

  const run = async (action) => {
    setBusy(true)
    setMessage(null)
    try {
      await action()
    } catch (error) {
      if (!error.cancelled) setMessage({ tone: "error", text: error.message })
      setBusy(false)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    run(async () => {
      if (creating) {
        await createAccount(email, password, name.trim())
        setLocalProfileName(name)
      } else {
        await signInWithAccount(email, password)
      }
      finish()
    })
  }

  const google = () => run(async () => {
    const { name: googleName, isNew } = await signInWithGoogle()
    if (isNew) setLocalProfileName(googleName)
    finish()
  })

  const forgot = () => {
    if (!email.trim()) {
      setMessage({ tone: "error", text: "Escreve o teu email e toca outra vez em \"Esqueci-me da palavra-passe\"." })
      return
    }
    run(async () => {
      await resetPassword(email)
      setMessage({ tone: "success", text: `Enviei um email para ${email.trim()} para criares uma nova palavra-passe.` })
      setBusy(false)
    })
  }

  const skip = () => {
    skipLogin()
    onSkip()
  }

  return (
    <div className="flex min-h-full flex-col bg-cream px-6 pb-6 pt-8">
      <div className="flex flex-col items-center gap-3">
        <div className="flex size-36 items-end justify-center overflow-hidden rounded-full border border-sand bg-cream-card">
          <img src="/mascot/busto.png" alt="Azeitona, a gata tartaruga" className="block size-[122px] object-contain" />
        </div>
        <div className="text-center">
          <h1 className="font-display text-[40px] font-bold leading-none text-olive-deep">Azeitona</h1>
          <p className="mt-2 text-sm leading-snug text-olive-dark">
            {creating ? "Cria a tua conta para usares o mesmo no telemóvel e no computador." : "Olá outra vez! Entra para veres o teu dia."}
          </p>
        </div>
      </div>

      <Segmented options={modes} value={mode} onChange={(value) => { setMode(value); setMessage(null) }} label="Entrar ou criar conta" className="mt-5" />

      <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
        {creating && (
          <Field label="Como te chamas?" htmlFor="login-name">
            <input id="login-name" autoComplete="given-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Marco" className={fieldClass} />
          </Field>
        )}
        <Field label="Email" htmlFor="login-email">
          <input id="login-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="o.teu@email.pt" className={fieldClass} />
        </Field>
        <Field label="Palavra-passe" htmlFor="login-password">
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete={creating ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={creating ? "Pelo menos 6 caracteres" : "A tua palavra-passe"}
              className={`${fieldClass} pr-12`}
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Esconder palavra-passe" : "Mostrar palavra-passe"} className="absolute right-0 top-0 grid size-[46px] place-items-center text-olive-dark">
              {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          </div>
        </Field>
        {!creating && (
          <div className="-mt-1 flex justify-end">
            <button type="button" onClick={forgot} disabled={busy} className="min-h-8 text-[13px] font-bold text-active">Esqueci-me da palavra-passe</button>
          </div>
        )}
        {message && (
          <p role={message.tone === "error" ? "alert" : "status"} className={`rounded-xl p-2.5 text-xs font-semibold ${message.tone === "error" ? "bg-danger-bg text-danger-text" : "bg-green-block text-green-text"}`}>{message.text}</p>
        )}
        <button type="submit" disabled={busy} className="mt-1 h-[54px] w-full rounded-[18px] bg-olive text-[15px] font-extrabold text-cream-soft transition-opacity disabled:opacity-60">
          {busy ? "Um momento…" : creating ? "Criar conta" : "Entrar"}
        </button>
      </form>

      <div className="mt-4 flex items-center gap-3 text-xs text-olive-dark">
        <span className="h-px flex-1 bg-sand" />ou<span className="h-px flex-1 bg-sand" />
      </div>

      <div className="mt-3.5 flex flex-col items-center gap-1">
        <button type="button" onClick={google} disabled={busy} className="flex h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl border border-sand bg-cream-card text-sm font-bold text-olive-deep disabled:opacity-60">
          <GoogleLogo />Continuar com Google
        </button>
        <button type="button" onClick={skip} disabled={busy} className="mt-1.5 min-h-10 px-2 text-[13px] font-bold text-active">Continuar sem conta</button>
        <p className="text-xs text-olive-dark">Sem conta, os dados ficam só neste dispositivo.</p>
      </div>
    </div>
  )
}
