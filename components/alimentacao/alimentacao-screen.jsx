import { useState } from "react"
import { ComprasSection } from "./compras-section"
import { ScreenHeader } from "@/components/layout/screen-header"
import { Segmented } from "@/components/ui/segmented"
import { CaloriasSection } from "./calorias-section"
import { ReceitasSection } from "./receitas-section"
import { RefeicoesSection } from "./refeicoes-section"

const sections = [
  { id: "compras", label: "Compras" },
  { id: "refeicoes", label: "Refeições" },
  { id: "receitas", label: "Receitas" },
  { id: "calorias", label: "Calorias" },
]

export function AlimentacaoScreen() {
  const [section, setSection] = useState("compras")

  return (
    <div className="flex min-h-full flex-col bg-cream">
      <ScreenHeader title="Alimentação" />
      <Segmented options={sections} value={section} onChange={setSection} label="Secções de alimentação" className="mx-5" />
      <div className="flex-1">
        {section === "compras" && <ComprasSection />}
        {section === "receitas" && <ReceitasSection />}
        {section === "refeicoes" && <RefeicoesSection onOpenRecipes={() => setSection("receitas")} />}
        {section === "calorias" && <CaloriasSection />}
      </div>
    </div>
  )
}
