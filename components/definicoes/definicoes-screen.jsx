import { useState } from "react"
import { Bell, Clock3, MoonStar } from "lucide-react"
import { MascotImage } from "@/components/ui/mascot"
import { AccountSection } from "./account-section"
import { GoogleSection } from "./google-section"
import { OrganizationsSection } from "./organizations-section"
import { SharingSection } from "./sharing-section"
import { ResetFoodSection } from "./reset-food-section"
import { ScreenHeader } from "@/components/layout/screen-header"
import { Segmented } from "@/components/ui/segmented"
import { TimeField } from "@/components/ui/time-field"
import { Toggle } from "@/components/ui/toggle"
import { Card, Field, SectionTitle, fieldClass } from "@/components/ui"
import { initialCalories, initialProfile } from "@/lib/data/azeitona-data"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { themeOptions } from "@/lib/hooks/use-theme"
import { restSettings } from "@/lib/rest-mode"

function SettingRow({ icon: Icon, title, subtitle, children, last = false }) {
  return (
    <div className={`flex min-h-[60px] items-center gap-3 py-1.5 ${last ? "" : "border-b border-sand"}`}>
      <Icon className="size-5 shrink-0 text-olive" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-olive-deep">{title}</p>
        <p className="text-xs text-olive-dark/75">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

const timeInput = "h-9 w-[5.5rem] shrink-0 rounded-lg bg-warm-block px-2 text-center text-xs font-bold text-warm-text outline-none"

export function DefinicoesScreen({ onBack, theme, onThemeChange }) {
  const [profile, setProfile] = useFirebaseStorage("profile", initialProfile)
  const [, setCalories] = useFirebaseStorage("calories", initialCalories)
  const rest = restSettings(profile)
  const [values, setValues] = useState(() => ({
    name: profile.name === "[Nome]" ? "" : profile.name,
    goal: String(profile.calorieGoal),
    notificationsEnabled: Boolean(profile.notificationsEnabled),
    reminderTime: profile.reminderTime ?? "09:00",
    restEnabled: rest.enabled,
    restStart: rest.start,
    restEnd: rest.end,
  }))
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")
  const set = (field, value) => setValues((current) => ({ ...current, [field]: value }))

  const save = () => {
    const calorieGoal = Number(values.goal)
    if (!values.name.trim()) return setError("Indica o teu nome.")
    if (!Number.isFinite(calorieGoal) || calorieGoal <= 0) return setError("O objetivo de calorias tem de ser um número positivo.")
    setError("")
    setProfile((current) => ({
      ...current,
      name: values.name.trim(),
      calorieGoal,
      notificationsEnabled: values.notificationsEnabled,
      reminderTime: values.reminderTime,
      restEnabled: values.restEnabled,
      restStart: values.restStart,
      restEnd: values.restEnd,
    }))
    setCalories((current) => ({ ...current, goal: calorieGoal }))
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  const initial = (values.name.trim() || "?").charAt(0).toUpperCase()

  return (
    <div className="flex min-h-full flex-col bg-cream">
      <ScreenHeader title="Definições" onBack={onBack} />
      <div className="flex-1 space-y-3.5 px-5 pb-4 pt-1">
        <Card className="p-3.5">
          <div className="flex items-center gap-3.5">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-olive font-display text-2xl font-bold text-cream-soft">{initial}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold text-olive-deep">{values.name.trim() || "O teu nome"}</p>
              <p className="text-xs text-olive-dark/75">Objetivo diário: {Number(values.goal || 0).toLocaleString("pt-PT")} kcal</p>
            </div>
            <MascotImage pose="definicoes" alt="" className="h-[74px] w-[62px] shrink-0" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <Field label="Nome" htmlFor="profile-name"><input id="profile-name" value={values.name} onChange={(event) => set("name", event.target.value)} placeholder="Ex.: Marco" className={fieldClass} /></Field>
            <Field label="Objetivo (kcal)" htmlFor="calorie-goal"><input id="calorie-goal" type="number" min="1" step="1" value={values.goal} onChange={(event) => set("goal", event.target.value)} className={fieldClass} /></Field>
          </div>
        </Card>

        <section className="space-y-2">
          <SectionTitle>Aparência</SectionTitle>
          <Segmented options={themeOptions} value={theme} onChange={onThemeChange} label="Aparência" />
        </section>

        <section className="space-y-2">
          <SectionTitle>Lembretes</SectionTitle>
          <Card className="px-3.5">
            <SettingRow icon={Bell} title="Lembretes e notificações" subtitle="Avisos de tarefas e eventos">
              <Toggle checked={values.notificationsEnabled} onChange={(value) => set("notificationsEnabled", value)} label="Ativar lembretes e notificações" />
            </SettingRow>
            <SettingRow icon={Clock3} title="Resumo diário da Azeitona" subtitle="Hora preferida">
              <label htmlFor="reminder-time" className="sr-only">Hora do resumo diário</label>
              <TimeField id="reminder-time" value={values.reminderTime} onChange={(time) => set("reminderTime", time)} className={timeInput} />
            </SettingRow>
            <SettingRow icon={MoonStar} title="Modo descanso" subtitle="Silencia os avisos durante a noite" last={!values.restEnabled}>
              <Toggle checked={values.restEnabled} onChange={(value) => set("restEnabled", value)} label="Modo descanso" />
            </SettingRow>
            {values.restEnabled && (
              <div className="flex items-center justify-end gap-2 pb-3 text-xs text-olive-dark/75">
                <label htmlFor="rest-start">Das</label>
                <TimeField id="rest-start" value={values.restStart} onChange={(time) => set("restStart", time)} className={timeInput} />
                <label htmlFor="rest-end">às</label>
                <TimeField id="rest-end" value={values.restEnd} onChange={(time) => set("restEnd", time)} className={timeInput} />
              </div>
            )}
          </Card>
        </section>

        <AccountSection />

        <GoogleSection />

        <OrganizationsSection memberName={values.name.trim() || profile.name} />

        <SharingSection />

        <ResetFoodSection />
      </div>

      <div className="sticky bottom-0 space-y-2 bg-cream px-5 pb-6 pt-2.5">
        {error && <p className="text-center text-xs font-bold text-danger-text">{error}</p>}
        {saved && <p className="text-center text-xs font-bold text-active">Definições guardadas.</p>}
        <button type="button" onClick={save} className="h-[54px] w-full rounded-[18px] bg-olive text-[15px] font-extrabold text-cream-soft">Guardar definições</button>
      </div>
    </div>
  )
}
