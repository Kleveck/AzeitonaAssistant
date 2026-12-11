import { useEffect } from "react"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { isTheme } from "@/lib/hooks/use-theme"

// Guarda a aparência também na conta, para se manter entre sessões e dispositivos.
// Usa um documento próprio ("appearance") para não colidir com o perfil.
export function ThemeSync({ theme, onThemeChange }) {
  const [savedTheme, setSavedTheme] = useFirebaseStorage("appearance", null)

  // Chegou um tema da conta (ou de outro dispositivo): aplica-o aqui.
  useEffect(() => {
    if (isTheme(savedTheme)) onThemeChange(savedTheme)
  }, [savedTheme, onThemeChange])

  // O tema mudou neste dispositivo: guarda-o na conta.
  useEffect(() => {
    setSavedTheme((current) => (current === theme ? current : theme))
  }, [theme, setSavedTheme])

  return null
}
