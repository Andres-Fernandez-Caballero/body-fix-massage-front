import { Redirect, Stack } from "expo-router"
import { useAuth } from "@/hooks/use-auth"
import { useAuthStore } from "@/data/store/auth.storage"
import { guardDecision } from "@/lib/auth-guard"

/**
 * Stack del cliente: las pestañas viven en (tabs)/ y el resto de las pantallas
 * (detalle del local, reservar, calificar, notificaciones…) se apilan encima.
 * En expo-router 58 una pestaña oculta (href nulo) redirige a la primera
 * pestaña, por eso estas pantallas no pueden estar dentro de <Tabs>.
 */
export default function ClientLayout() {
  const { authState, user } = useAuth()
  const hydrated = useAuthStore((s) => s.hydrated)

  const decision = guardDecision({ hydrated, authState, role: user?.role }, "client")
  if (decision === "wait") return null
  if (decision === "redirect") return <Redirect href="/" />

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="local/[id]" />
      <Stack.Screen name="local/reservar" />
      <Stack.Screen name="review/[bookingId]" />
      <Stack.Screen name="edit-profile" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="terms" />
      <Stack.Screen name="privacy" />
    </Stack>
  )
}
