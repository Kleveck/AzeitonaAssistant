import { useEffect } from "react"
import { initialCalories, initialMealPlan, initialNutritionHistory, initialShopping, initialWorkoutPlan } from "@/lib/data/azeitona-data"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { removeSampleWorkouts } from "@/lib/workouts"
import { removeSampleCalories, removeSampleHistory, removeSampleMeals, removeSampleShopping } from "@/lib/sample-data"

// Limpa os dados de exemplo antigos de Alimentação e do plano de treinos (dados pessoais; os partilhados não são mexidos).
export function SampleDataCleanup() {
  const [meals, setMeals] = useFirebaseStorage("meals", initialMealPlan)
  const [calories, setCalories] = useFirebaseStorage("calories", initialCalories)
  const [history, setHistory] = useFirebaseStorage("nutrition-history", initialNutritionHistory)
  const [shopping, setShopping] = useFirebaseStorage("shopping", initialShopping)
  const [workouts, setWorkouts] = useFirebaseStorage("workouts", initialWorkoutPlan)

  useEffect(() => {
    const next = removeSampleMeals(meals)
    if (next !== meals) setMeals(next)
  }, [meals, setMeals])
  useEffect(() => {
    const next = removeSampleCalories(calories)
    if (next !== calories) setCalories(next)
  }, [calories, setCalories])
  useEffect(() => {
    const next = removeSampleHistory(history)
    if (next !== history) setHistory(next)
  }, [history, setHistory])
  useEffect(() => {
    const next = removeSampleShopping(shopping)
    if (next !== shopping) setShopping(next)
  }, [shopping, setShopping])

  useEffect(() => {
    const next = removeSampleWorkouts(workouts)
    if (next !== workouts) setWorkouts(next)
  }, [workouts, setWorkouts])

  return null
}
