import { useState } from "react"
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator } from "react-native"
import { Colors } from "@/constants/Colors"
import { therapistApi, therapistApiMessage } from "@/data/api/therapist.api"
import { validatePasswordChange } from "@/lib/therapist-bookings"

interface Props {
  /** CU024: primer ingreso con la contraseña temporal. */
  mustChange?: boolean
  onDone: (message: string) => void
}

/** Cambiar contraseña: la misma acción que "Mi perfil" / "Cambiar contraseña" del portal. */
export function ChangePasswordForm({ mustChange = false, onDone }: Props) {
  const [current, setCurrent] = useState("")
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    const invalid = validatePasswordChange({ current, password, confirmation, mustChange })
    if (invalid) {
      setError(invalid)
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await therapistApi.changePassword(current, password, confirmation)
      setCurrent("")
      setPassword("")
      setConfirmation("")
      onDone(res.data.message ?? "Contraseña actualizada")
    } catch (e) {
      setError(therapistApiMessage(e, "No se pudo cambiar la contraseña."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <View style={{ gap: 10 }}>
      <Text style={styles.label}>{mustChange ? "Contraseña temporal" : "Contraseña actual"}</Text>
      <TextInput style={styles.input} value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" />
      <Text style={styles.label}>Nueva contraseña</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Mínimo 8 caracteres" />
      <Text style={styles.label}>Repetí la nueva contraseña</Text>
      <TextInput style={styles.input} value={confirmation} onChangeText={setConfirmation} secureTextEntry autoCapitalize="none" />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={submit} disabled={busy} activeOpacity={0.8}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Guardar contraseña</Text>}
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  label: { fontSize: 13, color: Colors.light.icon, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: Colors.light.border, borderRadius: 10, padding: 12, fontSize: 15, backgroundColor: "#fff" },
  error: { color: "#DC2626", fontSize: 13 },
  button: { backgroundColor: Colors.light.secondary, paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 6 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
})
