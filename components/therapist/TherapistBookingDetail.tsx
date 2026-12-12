import { useEffect, useState } from "react"
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Colors } from "@/constants/Colors"
import { TherapistBooking } from "@/contracts/models/therapist.interface"
import { therapistApi, therapistApiMessage } from "@/data/api/therapist.api"
import { useTherapistStore } from "@/data/store/therapist.storage"
import { cancelWarning, formatPrice, validateCancelReason } from "@/lib/therapist-bookings"
import { formatShortDate, StateBadge } from "./TherapistBookingRow"

interface Props {
  booking: TherapistBooking | null
  onClose: () => void
  /** Se llama después de finalizar o cancelar, para recargar la lista. */
  onChanged: () => void
}

/** Detalle del turno con las acciones del portal: Finalizar (CU010) y Cancelar (CU014). */
export function TherapistBookingDetail({ booking, onClose, onChanged }: Props) {
  const [mode, setMode] = useState<"detail" | "cancel">("detail")
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const reportError = useTherapistStore((s) => s.reportError)

  useEffect(() => {
    setMode("detail")
    setReason("")
    setError(null)
  }, [booking?.id])

  if (!booking) return null

  const finish = (message: string) => {
    Alert.alert("Listo", message)
    onChanged()
    onClose()
  }

  const confirmComplete = () => {
    Alert.alert("Finalizar turno", "¿Confirmás que el turno se realizó? Se le va a pedir al cliente que lo califique.", [
      { text: "Volver", style: "cancel" },
      {
        text: "Finalizar",
        onPress: async () => {
          setBusy(true)
          try {
            const res = await therapistApi.complete(booking.id)
            finish(res.data.message ?? "Turno finalizado")
          } catch (e) {
            reportError(e)
            Alert.alert("No se pudo finalizar", therapistApiMessage(e, "Probá de nuevo en un rato."))
          } finally {
            setBusy(false)
          }
        },
      },
    ])
  }

  const submitCancel = async () => {
    const invalid = validateCancelReason(reason)
    if (invalid) {
      setError(invalid)
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await therapistApi.cancel(booking.id, reason)
      finish(res.data.message ?? "Turno cancelado")
    } catch (e) {
      reportError(e)
      setError(therapistApiMessage(e, "No se pudo cancelar el turno."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{mode === "cancel" ? "Cancelar turno" : "Detalle del turno"}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={26} color={Colors.light.text} />
            </TouchableOpacity>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled">
            <Field label="Cliente" value={booking.clientName ?? "—"} />
            <Field label="Fecha" value={formatShortDate(booking.date)} />
            <Field label="Horario" value={`${booking.startTime} – ${booking.endTime}`} />
            <Field label="Especialidad" value={booking.especialidad ?? "—"} />
            <Field label="Precio" value={formatPrice(booking.price)} />
            <View style={styles.field}>
              <Text style={styles.label}>Estado</Text>
              <StateBadge booking={booking} />
            </View>
            {booking.cancellationReason ? <Field label="Motivo de cancelación" value={booking.cancellationReason} /> : null}

            {mode === "cancel" ? (
              <View style={{ marginTop: 12, gap: 8 }}>
                <View style={styles.warning}>
                  <Ionicons name="warning-outline" size={18} color="#B45309" />
                  <Text style={styles.warningText}>{cancelWarning(booking)}</Text>
                </View>
                <Text style={styles.label}>Motivo de la cancelación</Text>
                <TextInput
                  style={styles.input}
                  value={reason}
                  onChangeText={setReason}
                  placeholder="Ej.: Tuve un problema de salud y no puedo atender."
                  multiline
                  maxLength={500}
                />
                <Text style={styles.counter}>{reason.trim().length}/500 (mínimo 10)</Text>
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <TouchableOpacity style={[styles.button, styles.danger]} onPress={submitCancel} disabled={busy}>
                  {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Confirmar cancelación</Text>}
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.ghost]} onPress={() => setMode("detail")} disabled={busy}>
                  <Text style={[styles.buttonText, { color: Colors.light.text }]}>Volver</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ marginTop: 16, gap: 8 }}>
                {booking.canComplete && (
                  <TouchableOpacity style={[styles.button, styles.success]} onPress={confirmComplete} disabled={busy}>
                    {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Finalizar turno</Text>}
                  </TouchableOpacity>
                )}
                {booking.canCancel && (
                  <TouchableOpacity style={[styles.button, styles.danger]} onPress={() => setMode("cancel")} disabled={busy}>
                    <Text style={styles.buttonText}>Cancelar turno</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "90%" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  title: { fontSize: 20, fontWeight: "700", color: Colors.light.text },
  field: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.light.border, gap: 12 },
  label: { fontSize: 13, color: Colors.light.icon, fontWeight: "600" },
  value: { flexShrink: 1, textAlign: "right", fontSize: 15, color: Colors.light.text },
  warning: { flexDirection: "row", gap: 8, backgroundColor: "#FEF3C7", padding: 10, borderRadius: 10 },
  warningText: { flex: 1, color: "#92400E", fontSize: 13 },
  input: { borderWidth: 1, borderColor: Colors.light.border, borderRadius: 10, padding: 10, minHeight: 90, textAlignVertical: "top", fontSize: 15 },
  counter: { fontSize: 12, color: Colors.light.icon, textAlign: "right" },
  error: { color: "#DC2626", fontSize: 13 },
  button: { paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  success: { backgroundColor: "#10B981" },
  danger: { backgroundColor: "#EF4444" },
  ghost: { backgroundColor: Colors.light.border },
})
