import { useCallback, useEffect, useState } from "react"
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ScrollView, RefreshControl } from "react-native"
import { useFocusEffect } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Colors } from "@/constants/Colors"
import { therapistApi } from "@/data/api/therapist.api"
import { useTherapistStore } from "@/data/store/therapist.storage"
import { TherapistBooking, TherapistBookingState } from "@/contracts/models/therapist.interface"
import { TherapistBookingRow } from "@/components/therapist/TherapistBookingRow"
import { TherapistBookingDetail } from "@/components/therapist/TherapistBookingDetail"
import { STATE_FILTERS } from "@/lib/therapist-bookings"

/** Mis turnos: búsqueda por cliente, filtro por estado y detalle con Finalizar / Cancelar (como el portal). */
export default function TherapistSessionsScreen() {
  const insets = useSafeAreaInsets()
  const reportError = useTherapistStore((s) => s.reportError)
  const [state, setState] = useState<TherapistBookingState | null>(null)
  const [search, setSearch] = useState("")
  const [query, setQuery] = useState("")
  const [bookings, setBookings] = useState<TherapistBooking[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<TherapistBooking | null>(null)

  // Espera a que deje de escribir antes de buscar.
  useEffect(() => {
    const t = setTimeout(() => setQuery(search), 400)
    return () => clearTimeout(t)
  }, [search])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await therapistApi.bookings({ state, search: query })
      setBookings(res.data.data)
    } catch (e) {
      reportError(e)
      setError("No se pudieron cargar tus turnos.")
    } finally {
      setLoading(false)
    }
  }, [state, query])

  useFocusEffect(useCallback(() => { load() }, [load]))

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.title}>Mis turnos</Text>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={Colors.light.icon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por cliente"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={18} color={Colors.light.icon} />
          </TouchableOpacity>
        ) : null}
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {STATE_FILTERS.map((f) => {
            const active = f.value === state
            return (
              <TouchableOpacity key={f.label} style={[styles.chip, active && styles.chipActive]} onPress={() => setState(f.value)}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>
      </View>
      <FlatList
        data={bookings}
        keyExtractor={(b) => String(b.id)}
        renderItem={({ item }) => <TherapistBookingRow booking={item} onPress={() => setSelected(item)} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={!loading ? <Text style={styles.empty}>{error ?? "No hay turnos para mostrar."}</Text> : undefined}
      />
      <TherapistBookingDetail booking={selected} onClose={() => setSelected(null)} onChanged={load} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background, paddingHorizontal: 20 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.light.text, marginBottom: 12 },
  search: { flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: Colors.light.border, borderRadius: 12, paddingHorizontal: 12, backgroundColor: "#fff" },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 15 },
  chips: { gap: 8, paddingVertical: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: Colors.light.border, backgroundColor: "#fff" },
  chipActive: { backgroundColor: Colors.light.secondary, borderColor: Colors.light.secondary },
  chipText: { fontSize: 13, color: Colors.light.text, fontWeight: "600" },
  chipTextActive: { color: "#fff" },
  list: { paddingBottom: 40 },
  empty: { textAlign: "center", color: Colors.light.icon, marginTop: 40 },
})
