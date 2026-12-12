import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { Colors } from "@/constants/Colors"
import { TherapistBooking } from "@/contracts/models/therapist.interface"
import { formatPrice, stateColor } from "@/lib/therapist-bookings"

interface Props {
  booking: TherapistBooking
  onPress: () => void
  showDate?: boolean
}

export function formatShortDate(date: string): string {
  const [y, m, d] = date.split("-")
  return `${d}/${m}/${y}`
}

export function StateBadge({ booking }: { booking: TherapistBooking }) {
  const color = stateColor(booking.state.name)
  return (
    <View style={[styles.badge, { backgroundColor: color + "22" }]}>
      <Text style={[styles.badgeText, { color }]}>{booking.state.label}</Text>
    </View>
  )
}

/** Una fila de "Mis turnos" (cliente, fecha, horario, especialidad, precio, estado). */
export function TherapistBookingRow({ booking, onPress, showDate = true }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.strip, { backgroundColor: stateColor(booking.state.name) }]} />
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.client} numberOfLines={1}>{booking.clientName ?? "Cliente"}</Text>
          <StateBadge booking={booking} />
        </View>
        <Text style={styles.meta}>
          {showDate ? `${formatShortDate(booking.date)} · ` : ""}{booking.startTime} – {booking.endTime}
        </Text>
        <View style={styles.row}>
          <Text style={styles.meta} numberOfLines={1}>{booking.especialidad ?? "—"}</Text>
          <Text style={styles.price}>{formatPrice(booking.price)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", backgroundColor: "#fff", borderRadius: 12, marginBottom: 10, overflow: "hidden", borderWidth: 1, borderColor: Colors.light.border },
  strip: { width: 5 },
  body: { flex: 1, padding: 12, gap: 4 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  client: { flex: 1, fontSize: 16, fontWeight: "700", color: Colors.light.text },
  meta: { flexShrink: 1, fontSize: 13, color: Colors.light.icon },
  price: { fontSize: 14, fontWeight: "600", color: Colors.light.text },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: "700" },
})
