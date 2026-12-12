import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native"
import { useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Colors } from "@/constants/Colors"
import { ChangePasswordForm } from "@/components/therapist/ChangePasswordForm"

export default function TherapistChangePasswordScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.light.background }} contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="arrow-back" size={24} color={Colors.light.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Cambiar contraseña</Text>
      </View>
      <ChangePasswordForm
        onDone={(message) => {
          Alert.alert("Listo", message)
          router.back()
        }}
      />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { padding: 20, gap: 16 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { fontSize: 22, fontWeight: "700", color: Colors.light.text },
})
