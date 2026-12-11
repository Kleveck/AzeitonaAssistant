import { useState } from "react"
import { Card, SecondaryButton, SectionTitle } from "@/components/ui"
import { initialCalories, initialMealPlan, initialNutritionHistory, initialShopping } from "@/lib/data/azeitona-data"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { useOrganizations } from "@/lib/hooks/use-organizations"
import { useSharedStorage, useSharing } from "@/lib/hooks/use-shared-storage"
import { features } from "@/lib/features"

// Apaga os teus dados pessoais de Alimentação para veres a app como um utilizador novo.
export function ResetFoodSection() {
  const [, setMeals] = useFirebaseStorage("meals", initialMealPlan)
  const [, setShopping] = useFirebaseStorage("shopping", initialShopping)
  const [, setHistory] = useFirebaseStorage("shopping-history", [])
  const [, setStock] = useFirebaseStorage("meal-stock", [])
  const [, setPlan] = useFirebaseStorage("meal-plan", [])
  const [, setLibrary] = useFirebaseStorage("ingredient-library", [])
  const [, setCategories] = useFirebaseStorage("meal-categories", [])
  const [, setCalories] = useFirebaseStorage("calories", initialCalories)
  const [, setNutritionHistory] = useFirebaseStorage("nutrition-history", initialNutritionHistory)
  const [done, setDone] = useState(false)
  const [orgDone, setOrgDone] = useState(false)
  const [sharing] = useSharing()
  const { organizations } = useOrganizations()
  // Estes só escrevem na organização quando a área está partilhada (ver abaixo).
  const [, setOrgMeals] = useSharedStorage("meals", initialMealPlan, "meals")
  const [, setOrgShopping] = useSharedStorage("shopping", initialShopping, "shopping")
  const [, setOrgHistory] = useSharedStorage("shopping-history", [], "shopping")
  const mealsOrg = organizations.find((organization) => organization.id === sharing?.meals)
  const shoppingOrg = organizations.find((organization) => organization.id === sharing?.shopping)
  const orgNames = [...new Set([mealsOrg, shoppingOrg].filter(Boolean).map((organization) => organization.name))]

  if (!features.alimentacao) return null

  const reset = () => {
    if (!window.confirm("Apagar todas as compras, receitas, refeições e registos de calorias?\n\nOs dados partilhados com uma organização não são apagados. O objetivo diário de calorias mantém-se.")) return
    setMeals([])
    setStock([])
    setPlan([])
    setLibrary([])
    setCategories([])
    setShopping([])
    setHistory([])
    setCalories((current) => ({ ...current, entries: [] }))
    setNutritionHistory([])
    setDone(true)
  }

  const resetOrganization = () => {
    if (!window.confirm(`Apagar para TODOS os membros de ${orgNames.join(" e ")} as compras, receitas e refeições partilhadas?

Os teus dados pessoais não são apagados. Isto não pode ser desfeito.`)) return
    if (mealsOrg) setOrgMeals([])
    if (shoppingOrg) {
      setOrgShopping([])
      setOrgHistory([])
    }
    setOrgDone(true)
  }

  return (
    <section className="space-y-2">
      <SectionTitle>Dados de Alimentação</SectionTitle>
      <Card className="space-y-3 p-3.5">
        <p className="text-xs text-olive-dark">Apaga as tuas compras, receitas, refeições e registos de calorias, para recomeçares do zero.</p>
        <SecondaryButton onClick={reset} className="w-full text-danger-text">Apagar dados de Alimentação</SecondaryButton>
        {done && <p role="status" className="text-center text-xs font-bold text-active">Dados apagados.</p>}
        {orgNames.length > 0 && (
          <div className="space-y-3 border-t border-sand pt-3">
            <p className="text-xs text-olive-dark">Apaga as compras, receitas e refeições partilhadas com {orgNames.join(" e ")}. Todos os membros deixam de as ver.</p>
            <SecondaryButton onClick={resetOrganization} className="w-full text-danger-text">Apagar dados da organização</SecondaryButton>
            {orgDone && <p role="status" className="text-center text-xs font-bold text-active">Dados da organização apagados.</p>}
          </div>
        )}
      </Card>
    </section>
  )
}
