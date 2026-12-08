import { Redirect, Stack } from "expo-router"
import { useAuth } from "@/hooks/use-auth"
import { useAuthStore } from "@/data/store/auth.storage"
import { guardDecision } from "@/lib/auth-guard"

/** Stack del masajista: pestañas en (tabs)/ y "editar perfil" apilada encima. */
export default function TherapistLayout() {
  const { authState, user } = useAuth()
  const hydrated = useAuthStore((s) => s.hydrated)

  const decision = guardDecision({ hydrated, authState, role: user?.role }, "massage_therapist")
  if (decision === "wait") return null
  if (decision === "redirect") return <Redirect href="/" />

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="edit-profile" />
    </Stack>
  )
}
