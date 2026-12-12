import { useCallback, useMemo, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from "react-native"
import { useFocusEffect } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Colors } from "@/constants/Colors"
import { therapistApi } from "@/data/api/therapist.api"
import { useTherapistStore } from "@/data/store/therapist.storage"
import { TherapistBooking } from "@/contracts/models/therapist.interface"
import { TherapistBookingRow } from "@/components/therapist/TherapistBookingRow"
import { TherapistBookingDetail } from "@/components/therapist/TherapistBookingDetail"
import { formatDayLabel, groupByDate, MESES, monthGrid, monthRange, stateColor } from "@/lib/therapist-bookings"
import { argentinaToday } from "@/lib/argentina-time"

const DIAS_CORTOS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"]

/** Calendario: los turnos del mes con el color de su estado, como el calendario del portal. */
export default function TherapistCalendarScreen() {
  const insets = useSafeAreaInsets()
  const reportError = useTherapistStore((s) => s.reportError)
  const today = argentinaToday()
  const [year, setYear] = useState(Number(today.slice(0, 4)))
  const [month, setMonth] = useState(Number(today.slice(5, 7)))
  const [day, setDay] = useState(today)
  const [bookings, setBookings] = useState<TherapistBooking[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<TherapistBooking | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await therapistApi.bookings(monthRange(year, month))
      setBookings(res.data.data)
    } catch (e) {
      reportError(e)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [year, month])

  useFocusEffect(useCallback(() => { load() }, [load]))

  const byDate = useMemo(() => groupByDate(bookings), [bookings])
  const weeks = useMemo(() => monthGrid(year, month), [year, month])
  const dayBookings = byDate[day] ?? []

  const move = (delta: number) => {
    let m = month + delta
    let y = year
    if (m < 1) { m = 12; y-- }
    if (m > 12) { m = 1; y++ }
    setYear(y)
    setMonth(m)
    setDay(`${y}-${String(m).padStart(2, "0")}-01`)
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      >
        <Text style={styles.title}>Calendario</Text>
        <View style={styles.monthBar}>
          <TouchableOpacity onPress={() => move(-1)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="chevron-back" size={24} color={Colors.light.text} />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{MESES[month - 1]} {year}</Text>
          <TouchableOpacity onPress={() => move(1)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="chevron-forward" size={24} color={Colors.light.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.grid}>
          <View style={styles.week}>
            {DIAS_CORTOS.map((d) => <Text key={d} style={styles.weekday}>{d}</Text>)}
          </View>
          {weeks.map((week) => (
            <View key={week[0].date} style={styles.week}>
              {week.map(({ date, inMonth }) => {
                const items = byDate[date] ?? []
                const isSelected = date === day
                return (
                  <TouchableOpacity key={date} style={[styles.cell, isSelected && styles.cellSelected]} onPress={() => setDay(date)} disabled={!inMonth}>
                    <Text style={[styles.cellText, !inMonth && styles.outside, date === today && styles.today, isSelected && styles.selectedText]}>
                      {Number(date.slice(8))}
                    </Text>
                    <View style={styles.dots}>
                      {inMonth && items.slice(0, 3).map((b) => <View key={b.id} style={[styles.dot, { backgroundColor: stateColor(b.state.name) }]} />)}
                    </View>
                  </TouchableOpacity>
                )
              })}
            </View>
          ))}
        </View>

        <Text style={styles.dayTitle}>{formatDayLabel(day)}</Text>
        {dayBookings.length === 0 ? (
          <Text style={styles.empty}>No tenés turnos este día.</Text>
        ) : (
          dayBookings.map((b) => <TherapistBookingRow key={b.id} booking={b} showDate={false} onPress={() => setSelected(b)} />)
        )}
      </ScrollView>
      <TherapistBookingDetail booking={selected} onClose={() => setSelected(null)} onChanged={load} />
    </View>
  )
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.light.text, marginBottom: 12 },
  monthBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  monthLabel: { fontSize: 17, fontWeight: "700", color: Colors.light.text },
  grid: { backgroundColor: "#fff", borderRadius: 12, padding: 8, borderWidth: 1, borderColor: Colors.light.border },
  week: { flexDirection: "row" },
  weekday: { flex: 1, textAlign: "center", fontSize: 12, fontWeight: "700", color: Colors.light.icon, paddingVertical: 6 },
  cell: { flex: 1, alignItems: "center", paddingVertical: 6, borderRadius: 10 },
  cellSelected: { backgroundColor: Colors.light.secondary },
  cellText: { fontSize: 15, color: Colors.light.text },
  outside: { color: "#D1D5DB" },
  today: { fontWeight: "800", textDecorationLine: "underline" },
  selectedText: { color: "#fff" },
  dots: { flexDirection: "row", gap: 2, height: 6, marginTop: 3 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dayTitle: { fontSize: 17, fontWeight: "700", color: Colors.light.text, marginTop: 20, marginBottom: 10 },
  empty: { color: Colors.light.icon },
})
