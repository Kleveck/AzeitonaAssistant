import { useEffect, useMemo } from "react"
import { initialCalories } from "@/lib/data/azeitona-data"
import { entriesForDate, entryNutrition, sumNutrition } from "@/lib/nutrition"
import { toDateKey } from "@/lib/utils/dates"
import { useFirebaseStorage } from "./use-firebase-storage"

// Registos de calorias com data: o total "de hoje" reinicia todos os dias.
export function useCalories() {
  const [calories, setCalories, syncStatus] = useFirebaseStorage("calories", initialCalories)
  const todayKey = toDateKey()

  useEffect(() => {
    if (calories.entries.some((entry) => !entry.date)) {
      setCalories((current) => ({ ...current, entries: current.entries.map((entry) => (entry.date ? entry : { ...entry, date: toDateKey() })) }))
    }
  }, [calories.entries, setCalories])

  const todayEntries = useMemo(() => entriesForDate(calories.entries, todayKey), [calories.entries, todayKey])
  const todayTotals = useMemo(() => sumNutrition(todayEntries.map(entryNutrition)), [todayEntries])

  const addEntry = (entry) => {
    setCalories((current) => ({
      ...current,
      entries: [...current.entries, { id: `cal-${Date.now()}`, date: toDateKey(), time: new Date().toTimeString().slice(0, 5), ...entry }],
    }))
  }

  const removeEntry = (id) => {
    setCalories((current) => ({ ...current, entries: current.entries.filter((entry) => entry.id !== id) }))
  }

  return { calories, setCalories, todayEntries, todayTotals, addEntry, removeEntry, syncStatus }
}
