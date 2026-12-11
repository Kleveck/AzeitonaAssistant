import { ScreenHeader } from "@/components/layout/screen-header"
import { MascotImage } from "@/components/ui/mascot"

// Ecrã provisório das áreas que ainda não estão prontas (ver lib/features.js).
export function EmDesenvolvimento({ title, pose, detail }) {
  return (
    <div className="flex min-h-full flex-col bg-cream">
      <ScreenHeader title={title} />
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 pb-16 text-center">
        <MascotImage pose={pose} alt="Azeitona" className="h-40 w-36" />
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-bold text-olive-deep">Em desenvolvimento</h2>
          <p className="text-sm leading-relaxed text-olive-dark/75">{detail ?? "Estou a preparar esta área. Em breve vai estar disponível."}</p>
        </div>
      </div>
    </div>
  )
}
