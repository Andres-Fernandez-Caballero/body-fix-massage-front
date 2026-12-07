"use client"

import { useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Colors } from "@/constants/Colors"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { ResetPasswordSchema } from "@/contracts/schemas/auth/ResetPasswordSchema"

// CU004 "Recuperar contraseña", paso 2: código recibido por mail + contraseña nueva.
export default function ResetPasswordScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<{ email?: string }>()
  const email = typeof params.email === "string" ? params.email : ""
  const { resetPassword, forgotPassword } = useAuth()
  const { toast } = useToast()

  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [done, setDone] = useState(false)

  const goToLogin = () => router.dismissTo("/(auth)/client-login")

  const handleSubmit = async () => {
    const result = ResetPasswordSchema.safeParse({
      email,
      code: code.trim(),
      password,
      password_confirmation: passwordConfirmation,
    })
    if (!result.success) {
      toast({
        title: "Revisá los datos",
        description: result.error.issues[0]?.message ?? "Completá todos los campos.",
        variant: "danger",
      })
      return
    }

    setIsLoading(true)
    const outcome = await resetPassword(result.data)
    setIsLoading(false)

    if (outcome.ok) {
      setDone(true)
    } else {
      toast({
        title: "No pudimos cambiar la contraseña",
        description: outcome.message,
        variant: "danger",
      })
    }
  }

  const handleResend = async () => {
    setIsResending(true)
    const outcome = await forgotPassword(email)
    setIsResending(false)
    setCode("")

    toast(
      outcome === "sent"
        ? { title: "Código reenviado", description: "Revisá tu correo, te mandamos un código nuevo.", variant: "success" }
        : { title: "Error", description: "No pudimos reenviar el código. Intentá de nuevo en un rato.", variant: "danger" }
    )
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandHeader}>
          {!done ? (
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color={Colors.light.primary} />
            </TouchableOpacity>
          ) : (
            <View />
          )}
          <View style={styles.brandBadge}>
            <Ionicons name="key-outline" size={16} color="#fff" />
          </View>
        </View>

        {done ? (
          <View style={styles.successContainer}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-circle-outline" size={44} color={Colors.light.primary} />
            </View>
            <Text style={styles.title}>¡Listo!</Text>
            <Text style={styles.successText}>
              Tu contraseña se actualizó. Ya podés iniciar sesión con la nueva. Por seguridad, cerramos tu sesión
              en los demás dispositivos.
            </Text>
            <TouchableOpacity style={styles.submitButton} onPress={goToLogin}>
              <Text style={styles.submitButtonText}>Ir a iniciar sesión</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <Text style={styles.title}>Revisá tu correo</Text>
              <Text style={styles.subtitle}>
                Si <Text style={styles.emailHighlight}>{email || "tu email"}</Text> está registrado, te mandamos un
                código de 6 números. Vence en 15 minutos.
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Código</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="keypad-outline" size={18} color={Colors.light.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.codeInput]}
                    placeholder="000000"
                    placeholderTextColor={Colors.light.icon}
                    value={code}
                    onChangeText={(text) => setCode(text.replace(/\D/g, "").slice(0, 6))}
                    keyboardType="number-pad"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    textContentType="oneTimeCode"
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Contraseña nueva</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={18} color={Colors.light.icon} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Mínimo 8 caracteres"
                    placeholderTextColor={Colors.light.icon}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="new-password"
                    textContentType="newPassword"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={Colors.light.icon}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Repetí la contraseña nueva</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={18} color={Colors.light.icon} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Repetí la contraseña"
                    placeholderTextColor={Colors.light.icon}
                    value={passwordConfirmation}
                    onChangeText={setPasswordConfirmation}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                  />
                </View>
              </View>

              <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={isLoading}>
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={styles.submitButtonText}>Cambiar contraseña</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resendButton}
                onPress={handleResend}
                disabled={isResending || !email}
              >
                {isResending ? (
                  <ActivityIndicator color={Colors.light.primary} />
                ) : (
                  <Text style={styles.resendText}>¿No te llegó? Reenviar código</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  brandHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 60,
    marginBottom: 32,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  brandBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.light.text,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.light.icon,
    lineHeight: 22,
  },
  emailHighlight: {
    color: Colors.light.text,
    fontWeight: "600",
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 8,
    letterSpacing: 0.1,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.light.text,
    paddingVertical: 14,
  },
  codeInput: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 8,
  },
  eyeButton: {
    padding: 4,
  },
  submitButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 14,
    paddingVertical: 17,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  resendButton: {
    alignItems: "center",
    paddingVertical: 18,
  },
  resendText: {
    color: Colors.light.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  successContainer: {
    flex: 1,
    alignItems: "center",
    paddingTop: 20,
  },
  successIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.light.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
  },
  successText: {
    fontSize: 15,
    color: Colors.light.icon,
    lineHeight: 23,
    textAlign: "center",
    marginBottom: 36,
  },
})
