import { TherapistBooking, TherapistBookingState } from "@/contracts/models/therapist.interface"
import { argentinaDateTime } from "./argentina-time"

/** Filtros de estado de "Mis turnos" (los mismos del portal /app). */
export const STATE_FILTERS: { value: TherapistBookingState | null; label: string }[] = [
  { value: null, label: "Todos" },
  { value: "pending_payment", label: "Pago pendiente" },
  { value: "pending", label: "Pendiente" },
  { value: "confirmed", label: "Confirmado" },
  { value: "completed", label: "Finalizado" },
  { value: "cancelled", label: "Cancelado" },
  { value: "expired", label: "Expirado" },
]

/** Colores por estado, iguales a los del calendario del portal. */
export function stateColor(state: TherapistBookingState): string {
  switch (state) {
    case "pending": return "#F59E0B"
    case "confirmed": return "#10B981"
    case "cancelled": return "#EF4444"
    default: return "#6B7280"
  }
}

export function formatPrice(price: number | null): string {
  if (price == null) return "—"
  return `$ ${Math.round(price).toLocaleString("es-AR").replace(/,/g, ".")}`
}

/** Texto del aviso antes de cancelar (igual que el portal; R1). */
export function cancelWarning(booking: TherapistBooking): string {
  return booking.paid
    ? "El cliente abonó el turno. Si cancelás, se le reembolsará el 100% por Mercado Pago y se avisará al cliente y al local."
    : "Se avisará al cliente y al local."
}

/** CU014: motivo obligatorio, de 10 a 500 caracteres. Null si está bien. */
export function validateCancelReason(reason: string): string | null {
  const text = reason.trim()
  if (!text) return "Escribí el motivo de la cancelación."
  if (text.length < 10) return "El motivo tiene que tener al menos 10 caracteres."
  if (text.length > 500) return "El motivo puede tener hasta 500 caracteres."
  return null
}

/** Mi perfil / contraseña temporal (CU024). Null si está bien. */
export function validatePasswordChange(input: { current: string; password: string; confirmation: string; mustChange?: boolean }): string | null {
  if (!input.current) return "Ingresá tu contraseña actual."
  if (input.password.length < 8) return "La nueva contraseña tiene que tener al menos 8 caracteres."
  if (input.password !== input.confirmation) return "Las contraseñas no coinciden."
  if (input.mustChange && input.password === input.current) return "La nueva contraseña tiene que ser distinta de la temporal."
  return null
}

const pad = (n: number) => String(n).padStart(2, "0")
const ymd = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`

/** Semanas (de lunes a domingo) del mes, para el calendario. `month` va de 1 a 12. */
export function monthGrid(year: number, month: number): { date: string; inMonth: boolean }[][] {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const offset = (first.getUTCDay() + 6) % 7 // lunes = 0
  const start = new Date(Date.UTC(year, month - 1, 1 - offset))
  const weeks: { date: string; inMonth: boolean }[][] = []
  const cursor = new Date(start)
  do {
    const week: { date: string; inMonth: boolean }[] = []
    for (let i = 0; i < 7; i++) {
      week.push({ date: ymd(cursor), inMonth: cursor.getUTCMonth() === month - 1 })
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
    weeks.push(week)
  } while (cursor.getUTCMonth() === month - 1)
  return weeks
}

export function monthRange(year: number, month: number): { from: string; to: string } {
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return { from: `${year}-${pad(month)}-01`, to: `${year}-${pad(month)}-${pad(last)}` }
}

export function groupByDate(bookings: TherapistBooking[]): Record<string, TherapistBooking[]> {
  const groups: Record<string, TherapistBooking[]> = {}
  for (const b of bookings) (groups[b.date] ??= []).push(b)
  for (const date of Object.keys(groups)) groups[date].sort((a, b) => a.startTime.localeCompare(b.startTime))
  return groups
}

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
export const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]

/** "Sábado 12/12/2026" */
export function formatDayLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number)
  const dia = DIAS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
  return `${dia} ${pad(d)}/${pad(m)}/${y}`
}

/** Próximos turnos confirmados (todavía no empezaron), del más cercano al más lejano. */
export function upcomingBookings(bookings: TherapistBooking[], now: Date = new Date()): TherapistBooking[] {
  return bookings
    .filter((b) => b.state.name === "confirmed" && argentinaDateTime(b.date, b.startTime).getTime() > now.getTime())
    .sort((a, b) => argentinaDateTime(a.date, a.startTime).getTime() - argentinaDateTime(b.date, b.startTime).getTime())
}

/** El backend bloquea al masajista (contraseña temporal, CU024, o local suspendido): hay que recargar su perfil. */
export function isAccessBlockedError(error: any): boolean {
  const res = error?.response
  return res?.status === 403 && ["cambio_de_contrasena", "local_suspendido"].includes(res?.data?.reason)
}
