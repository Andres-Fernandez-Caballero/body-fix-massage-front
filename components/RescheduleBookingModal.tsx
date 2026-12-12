import { useEffect, useMemo, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Colors } from "@/constants/Colors"
import { Booking } from "@/contracts/models/booking.interface"
import { LocalAvailabilityDay, LocalSlot } from "@/contracts/models/local.interface"
import { getLocalSlots } from "@/data/api/locals.api"
import { useBookings } from "@/hooks/use-bookings"
import { argentinaDateTime } from "@/lib/argentina-time"

const DAY_MS = 24 * 60 * 60 * 1000

/** Fecha/hora del turno (hora de Argentina) a partir de "YYYY-MM-DD" + "HH:mm[:ss]". */
export function toLocalDateTime(date: string, time: string): Date {
  return argentinaDateTime(date, time)
}

// La lógica de R4 (una sola vez, hasta 15 minutos después del inicio) vive en lib/booking-reschedule.
export { canRescheduleBooking, getRescheduleBlockedMessage } from "@/lib/booking-reschedule"

const formatDay = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

export default function RescheduleBookingModal({
  booking,
  visible,
  onClose,
  onRescheduled,
}: {
  booking: Booking
  visible: boolean
  onClose: () => void
  onRescheduled: (message: string) => void
}) {
  const { rescheduleBooking } = useBookings()
  const [days, setDays] = useState<LocalAvailabilityDay[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selected, setSelected] = useState<{ date: string; slot: LocalSlot } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const maxAt = booking.maxRescheduleAt ? new Date(booking.maxRescheduleAt) : null

  const loadSlots = async () => {
    if (!booking.localId) {
      setLoadError("No se encontró el local de este turno.")
      return
    }
    setLoading(true)
    setLoadError(null)
    try {
      // Solo pedimos los días necesarios para llegar al límite de reprogramación.
      const daysAhead = maxAt
        ? Math.max(2, Math.ceil((maxAt.getTime() - Date.now()) / DAY_MS) + 1)
        : 14
      setDays(await getLocalSlots(booking.localId, daysAhead))
    } catch (err: any) {
      setLoadError(err?.response?.data?.message ?? "No se pudieron cargar los horarios.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!visible) return
    setSelected(null)
    setSubmitError(null)
    loadSlots()
  }, [visible, booking.id])

  // Horarios futuros, dentro del límite del backend y distintos al turno actual.
  const availableDays = useMemo(() => {
    const now = Date.now()
    const currentStart = booking.startTime?.slice(0, 5)
    return days
      .map((day) => ({
        ...day,
        slots: day.slots.filter((slot) => {
          const start = toLocalDateTime(day.date, slot.startTime).getTime()
          if (start <= now) return false
          if (maxAt && start > maxAt.getTime()) return false
          if (day.date === booking.date && slot.startTime.slice(0, 5) === currentStart) return false
          return true
        }),
      }))
      .filter((day) => day.slots.length > 0)
  }, [days, booking.date, booking.startTime, booking.maxRescheduleAt])

  const handleConfirm = async () => {
    if (!selected) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const result = await rescheduleBooking(booking.id, {
        date: selected.date,
        startTime: selected.slot.startTime.slice(0, 5),
      })
      onRescheduled(result.message)
    } catch (err: any) {
      const data = err?.response?.data
      const fieldError = data?.errors ? (Object.values(data.errors).flat()[0] as string | undefined) : undefined
      setSubmitError(fieldError ?? data?.message ?? err?.message ?? "No se pudo reprogramar el turno.")
    } finally {
      setSubmitting(false)
    }
  }

  const remaining = booking.remainingReschedules ?? 0

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.iconWrapper}>
              <Ionicons name="calendar-outline" size={24} color={Colors.light.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Reprogramar turno</Text>
              <Text style={styles.subtitle}>
                Te {remaining === 1 ? "queda 1 reprogramación" : `quedan ${remaining} reprogramaciones`}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={18} color={Colors.light.icon} />
            </TouchableOpacity>
          </View>

          {maxAt && (
            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.light.primary} />
              <Text style={styles.infoText}>
                Podés mover el turno hasta el{" "}
                {maxAt.toLocaleString("es-AR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                {" "}(24hs después del horario original).
              </Text>
            </View>
          )}

          {/* R4 (12/12/2026): avisar antes de confirmar que después solo se devuelve el 50% */}
          <View style={styles.warningBox}>
            <Ionicons name="alert-circle-outline" size={16} color="#B45309" />
            <Text style={styles.warningText}>
              Si reprogramás y después cancelás el turno, se te devuelve el 50% de lo abonado.
            </Text>
          </View>

          <ScrollView style={styles.list} contentContainerStyle={{ gap: 16, paddingBottom: 4 }}>
            {loading ? (
              <ActivityIndicator style={{ marginVertical: 24 }} color={Colors.light.primary} />
            ) : loadError ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>{loadError}</Text>
                <TouchableOpacity onPress={loadSlots} style={styles.retryButton}>
                  <Ionicons name="refresh-outline" size={15} color={Colors.light.primary} />
                  <Text style={styles.retryText}>Reintentar</Text>
                </TouchableOpacity>
              </View>
            ) : availableDays.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="calendar-clear-outline" size={32} color={Colors.light.icon} />
                <Text style={styles.emptyText}>No hay horarios disponibles dentro del plazo permitido.</Text>
              </View>
            ) : (
              availableDays.map((day) => (
                <View key={day.date} style={{ gap: 8 }}>
                  <Text style={styles.dayLabel}>{formatDay(day.date)}</Text>
                  <View style={styles.slotsGrid}>
                    {day.slots.map((slot) => {
                      const active = selected?.date === day.date && selected.slot.startTime === slot.startTime
                      return (
                        <TouchableOpacity
                          key={slot.startTime}
                          style={[styles.slotChip, active && styles.slotChipActive]}
                          onPress={() => setSelected({ date: day.date, slot })}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.slotText, active && styles.slotTextActive]}>
                            {slot.startTime.slice(0, 5)}
                          </Text>
                        </TouchableOpacity>
                      )
                    })}
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          {submitError && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={Colors.light.error} />
              <Text style={styles.errorText}>{submitError}</Text>
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.secondaryBtnText}>Volver</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtn, (!selected || submitting) && { opacity: 0.5 }]}
              onPress={handleConfirm}
              disabled={!selected || submitting}
              activeOpacity={0.85}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.primaryBtnText}>Confirmar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(0,0,0,0.45)" },
  card: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "85%",
    backgroundColor: Colors.light.background,
    borderRadius: 24,
    padding: 20,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  title: { fontSize: 18, fontWeight: "800", color: Colors.light.text },
  subtitle: { fontSize: 13, color: Colors.light.icon, marginTop: 2 },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.light.card,
    justifyContent: "center",
    alignItems: "center",
  },
  infoBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: Colors.light.primaryLight,
    borderRadius: 12,
    padding: 12,
  },
  infoText: { flex: 1, fontSize: 13, color: Colors.light.text, lineHeight: 18 },
  list: { flexGrow: 0 },
  dayLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.light.text,
    textTransform: "capitalize",
  },
  slotsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  slotChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.light.card,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
  },
  slotChipActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  slotText: { fontSize: 14, fontWeight: "600", color: Colors.light.text },
  slotTextActive: { color: "#fff" },
  empty: { alignItems: "center", gap: 10, paddingVertical: 20 },
  emptyText: { fontSize: 14, color: Colors.light.icon, textAlign: "center" },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.primary,
  },
  retryText: { fontSize: 14, color: Colors.light.primary, fontWeight: "600" },
  warningBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  warningText: { flex: 1, fontSize: 13, color: "#92400E", lineHeight: 18 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.light.errorLight,
    borderRadius: 10,
    padding: 12,
  },
  errorText: { flex: 1, fontSize: 13, color: Colors.light.error, lineHeight: 18 },
  actions: { flexDirection: "row", gap: 10 },
  secondaryBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  secondaryBtnText: { fontSize: 15, fontWeight: "600", color: Colors.light.text },
  primaryBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: Colors.light.primary,
  },
  primaryBtnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
})
