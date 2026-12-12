import { useCallback, useState } from "react"
import { View, Text, StyleSheet, ScrollView, RefreshControl, Image } from "react-native"
import { useFocusEffect } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Colors } from "@/constants/Colors"
import { NotificationSidebar } from "@/components/LayoutWithNotifications/NotificationSidebar"
import { NotificationButton } from "@/components/LayoutWithNotifications/NotificationButton"
import { useNotificationState } from "@/components/LayoutWithNotifications/use-notification-state"
import { useTherapistStore } from "@/data/store/therapist.storage"
import { therapistApi } from "@/data/api/therapist.api"
import { TherapistBooking } from "@/contracts/models/therapist.interface"
import { TherapistBookingRow } from "@/components/therapist/TherapistBookingRow"
import { TherapistBookingDetail } from "@/components/therapist/TherapistBookingDetail"
import { upcomingBookings } from "@/lib/therapist-bookings"
import { argentinaToday } from "@/lib/argentina-time"

/** Inicio: campanita, turnos para finalizar y próximos turnos confirmados. */
export default function TherapistDashboardScreen() {
  const insets = useSafeAreaInsets()
  const reportError = useTherapistStore((s) => s.reportError)
  const { showNotifications, onOpen, onClose, unreadCount } = useNotificationState()
  const me = useTherapistStore((s) => s.me)
  const [bookings, setBookings] = useState<TherapistBooking[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<TherapistBooking | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await therapistApi.bookings({ state: "confirmed", from: argentinaToday() })
      setBookings(res.data.data)
    } catch (e) {
      reportError(e)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshMe = useTherapistStore((s) => s.refresh)
  useFocusEffect(useCallback(() => { load(); refreshMe() }, [load, refreshMe]))

  const toComplete = bookings.filter((b) => b.canComplete)
  const upcoming = upcomingBookings(bookings).slice(0, 5)

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      >
        <View style={styles.header}>
          <View style={styles.who}>
            {me?.fotoUrl ? (
              <Image source={{ uri: me.fotoUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarEmpty]}>
                <Ionicons name="person" size={22} color="#fff" />
              </View>
            )}
            <View style={{ flexShrink: 1 }}>
              <Text style={styles.greeting} numberOfLines={1}>Hola, {me?.nombre ?? ""}</Text>
              {me?.localNombre ? <Text style={styles.subtitle} numberOfLines={1}>{me.localNombre}</Text> : null}
            </View>
          </View>
          <NotificationButton onOpen={onOpen} unreadCount={unreadCount} />
        </View>

        {toComplete.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Para finalizar</Text>
            <Text style={styles.hint}>Turnos que ya empezaron: tocá uno para marcarlo como finalizado.</Text>
            {toComplete.map((b) => <TherapistBookingRow key={b.id} booking={b} onPress={() => setSelected(b)} />)}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Próximos turnos</Text>
          {upcoming.length === 0 ? (
            <Text style={styles.hint}>No tenés turnos confirmados por delante.</Text>
          ) : (
            upcoming.map((b) => <TherapistBookingRow key={b.id} booking={b} onPress={() => setSelected(b)} />)
          )}
        </View>
      </ScrollView>

      <TherapistBookingDetail booking={selected} onClose={() => setSelected(null)} onChanged={load} />
      <NotificationSidebar showNotifications={showNotifications} onClose={onClose} variant="therapist" />
    </View>
  )
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20, gap: 12 },
  who: { flexDirection: "row", alignItems: "center", gap: 12, flexShrink: 1 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  avatarEmpty: { backgroundColor: Colors.light.secondary, alignItems: "center", justifyContent: "center" },
  greeting: { fontSize: 22, fontWeight: "700", color: Colors.light.text },
  subtitle: { fontSize: 14, color: Colors.light.icon },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.light.text, marginBottom: 6 },
  hint: { fontSize: 13, color: Colors.light.icon, marginBottom: 10 },
})
