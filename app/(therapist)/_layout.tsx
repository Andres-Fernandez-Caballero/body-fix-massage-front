import { useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, AppState } from "react-native"
import { Redirect, Stack, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useAuth } from "@/hooks/use-auth"
import { useAuthStore } from "@/data/store/auth.storage"
import { useTherapistStore } from "@/data/store/therapist.storage"
import { guardDecision } from "@/lib/auth-guard"
import { Colors } from "@/constants/Colors"
import { ChangePasswordForm } from "@/components/therapist/ChangePasswordForm"

/**
 * App del masajista: lo mismo que el portal /app.
 * Igual que en el portal, con la contraseña temporal (CU024) solo puede cambiarla,
 * y con el local suspendido no puede gestionar turnos.
 */
export default function TherapistLayout() {
  const { authState, user, logout } = useAuth()
  const hydrated = useAuthStore((s) => s.hydrated)
  const { me, loading, error, refresh, clear } = useTherapistStore()
  const router = useRouter()
  const insets = useSafeAreaInsets()

  const decision = guardDecision({ hydrated, authState, role: user?.role }, "massage_therapist")

  useEffect(() => {
    if (decision === "allow") refresh()
  }, [decision, user?.id])

  // Lo que se cambie desde el portal (foto, contraseña temporal, local suspendido) se ve al volver a la app.
  useEffect(() => {
    if (decision !== "allow") return
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh()
    })
    return () => sub.remove()
  }, [decision])

  if (decision === "wait") return null
  if (decision === "redirect") return <Redirect href="/" />

  const handleLogout = async () => {
    try {
      await logout()
    } catch {}
    clear()
    router.replace("/")
  }

  if (!me) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        {loading || !error ? (
          <ActivityIndicator color={Colors.light.secondary} />
        ) : (
          <>
            <Text style={styles.text}>{error}</Text>
            <TouchableOpacity style={styles.button} onPress={refresh}>
              <Text style={styles.buttonText}>Reintentar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout}>
              <Text style={styles.link}>Cerrar sesión</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    )
  }

  if (me.mustChangePassword) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: Colors.light.background }} contentContainerStyle={[styles.page, { paddingTop: insets.top + 24 }]} keyboardShouldPersistTaps="handled">
        <Ionicons name="key-outline" size={40} color={Colors.light.secondary} />
        <Text style={styles.title}>Cambiá tu contraseña</Text>
        <Text style={styles.text}>Estás usando la contraseña temporal que te dio el local. Para seguir, elegí una nueva.</Text>
        <ChangePasswordForm
          mustChange
          onDone={(message) => {
            Alert.alert("Listo", message)
            refresh()
          }}
        />
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.link}>Cerrar sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    )
  }

  if (me.localSuspendido) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Ionicons name="pause-circle-outline" size={48} color="#EF4444" />
        <Text style={styles.title}>Local suspendido</Text>
        <Text style={styles.text}>
          {me.localNombre ?? "Tu local"} está suspendido, así que por ahora no podés gestionar turnos. Consultá con el local.
        </Text>
        <TouchableOpacity style={styles.button} onPress={refresh}>
          <Text style={styles.buttonText}>Volver a revisar</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.link}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="change-password" />
    </Stack>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 14, backgroundColor: Colors.light.background },
  page: { padding: 24, gap: 14 },
  title: { fontSize: 22, fontWeight: "700", color: Colors.light.text },
  text: { fontSize: 15, color: Colors.light.icon, textAlign: "center" },
  button: { backgroundColor: Colors.light.secondary, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  buttonText: { color: "#fff", fontWeight: "700" },
  link: { color: "#EF4444", fontWeight: "600", textAlign: "center", marginTop: 8 },
})
