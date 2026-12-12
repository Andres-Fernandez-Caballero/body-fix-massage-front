import { useCallback, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert } from "react-native"
import { useFocusEffect, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Colors } from "@/constants/Colors"
import { useAuth } from "@/hooks/use-auth"
import { useTherapistStore } from "@/data/store/therapist.storage"
import { therapistApi, therapistApiMessage } from "@/data/api/therapist.api"

/** Mi perfil: lo mismo que en el portal (foto y contraseña). Nombre, email y local son de solo lectura. */
export default function TherapistProfileScreen() {
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { logout } = useAuth()
  const { me, refresh, clear } = useTherapistStore()
  const [uploading, setUploading] = useState(false)

  // Si cambió la foto desde el portal, se ve al entrar acá.
  useFocusEffect(useCallback(() => { refresh() }, [refresh]))

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== "granted") {
      Alert.alert("Permiso requerido", "Necesitamos acceso a tu galería para cambiar la foto.")
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images", allowsEditing: true, aspect: [1, 1], quality: 0.8 })
    if (result.canceled || !result.assets?.[0]) return
    const asset = result.assets[0]
    setUploading(true)
    try {
      const res = await therapistApi.uploadPhoto(asset.uri, asset.mimeType ?? "image/jpeg", (asset as any).file ?? undefined)
      await refresh()
      Alert.alert("Listo", res.data.message ?? "Foto actualizada")
    } catch (e) {
      Alert.alert("No se pudo subir la foto", therapistApiMessage(e, "Probá con otra imagen (JPG, PNG o WEBP de hasta 2 MB)."))
    } finally {
      setUploading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch {}
    clear()
    router.replace("/")
  }

  const fullName = [me?.nombre, me?.apellido].filter(Boolean).join(" ")

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.light.background }} contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.title}>Mi perfil</Text>

      <View style={styles.card}>
        <TouchableOpacity onPress={pickPhoto} disabled={uploading} activeOpacity={0.8}>
          {me?.fotoUrl ? (
            <Image source={{ uri: me.fotoUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarEmpty]}>
              <Ionicons name="person" size={40} color="#fff" />
            </View>
          )}
          <View style={styles.cameraBadge}>
            {uploading ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="camera" size={16} color="#fff" />}
          </View>
        </TouchableOpacity>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.email}>{me?.email}</Text>
        {me?.localNombre ? (
          <View style={styles.localRow}>
            <Ionicons name="business-outline" size={14} color={Colors.light.icon} />
            <Text style={styles.email}>{me.localNombre}</Text>
          </View>
        ) : null}
      </View>

      <TouchableOpacity style={styles.item} onPress={pickPhoto} disabled={uploading}>
        <Ionicons name="image-outline" size={22} color={Colors.light.secondary} />
        <Text style={styles.itemText}>Cambiar foto</Text>
        <Ionicons name="chevron-forward" size={18} color={Colors.light.icon} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.item} onPress={() => router.push("/(therapist)/change-password")}>
        <Ionicons name="key-outline" size={22} color={Colors.light.secondary} />
        <Text style={styles.itemText}>Cambiar contraseña</Text>
        <Ionicons name="chevron-forward" size={18} color={Colors.light.icon} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.logout} onPress={handleLogout} activeOpacity={0.8}>
        <Ionicons name="log-out-outline" size={20} color="#EF4444" />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40, gap: 12 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.light.text },
  card: { alignItems: "center", backgroundColor: "#fff", borderRadius: 16, padding: 20, gap: 4, borderWidth: 1, borderColor: Colors.light.border },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  avatarEmpty: { backgroundColor: Colors.light.secondary, alignItems: "center", justifyContent: "center" },
  cameraBadge: { position: "absolute", right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.light.secondary, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#fff" },
  name: { fontSize: 20, fontWeight: "700", color: Colors.light.text, marginTop: 10 },
  email: { fontSize: 14, color: Colors.light.icon },
  localRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  item: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#fff", borderRadius: 12, padding: 16, borderWidth: 1, borderColor: Colors.light.border },
  itemText: { flex: 1, fontSize: 16, color: Colors.light.text, fontWeight: "600" },
  logout: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 16, marginTop: 12 },
  logoutText: { color: "#EF4444", fontWeight: "700", fontSize: 16 },
})
