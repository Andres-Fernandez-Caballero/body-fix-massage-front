import { Booking } from "@/contracts/models/booking.interface"
import { argentinaDateTime } from "./argentina-time"

const CANCELLED_BY_LABEL = {
  client: "Vos",
  local: "El local",
  therapist: "El masajista",
  system: "El sistema",
} as const

/**
 * CU007: el turno ya empezó (o pasó), así que no se puede cancelar.
 * El backend lo valida igual; esto solo oculta el botón.
 */
export function hasBookingStarted(booking: Booking, now: Date = new Date()): boolean {
  // Hora de Argentina, sin importar la zona del teléfono.
  const start = argentinaDateTime(booking.date, booking.startTime)
  return start.getTime() <= now.getTime()
}

/**
 * CU014 2A: motivo de la cancelación para mostrar en el detalle del turno.
 * Devuelve null si el turno no está cancelado o no tiene motivo.
 */
export function getCancellationInfo(booking: Booking): { reason: string; cancelledByLabel: string | null } | null {
  const reason = booking.cancellationReason?.trim()
  if (booking.state.name !== "cancelled" || !reason) return null
  return {
    reason,
    cancelledByLabel: booking.cancelledBy ? CANCELLED_BY_LABEL[booking.cancelledBy] : null,
  }
}

export type RefundMotivo = "con_anticipacion" | "menos_de_24hs" | "reprogramado"

/** ¿El turno se movió de su fecha/hora original (el cliente ya lo reprogramó)? */
export function wasBookingRescheduled(booking: Booking): boolean {
  if (!booking.originalDate) return false
  return (
    booking.originalDate !== booking.date ||
    (booking.originalStartTime?.slice(0, 5) ?? "") !== (booking.startTime?.slice(0, 5) ?? "")
  )
}

/**
 * Reembolso que le corresponde al cliente si cancela ahora (el backend hace el
 * cálculo real y lo manda en `cancellationRefundPercentage`):
 * R2 100% con 24 hs o más · R3 50% con menos · R4 50% si ya reprogramó.
 * Solo aplica a turnos confirmados con monto.
 */
export function getRefundEstimate(
  booking: Booking,
  now: Date = new Date(),
): { percent: 100 | 50; amount: number; motivo: RefundMotivo } | null {
  const price = Number(booking.price ?? 0)
  if (booking.state.name !== "confirmed" || price <= 0) return null

  const reprogramado = wasBookingRescheduled(booking)
  const hoursLeft = (argentinaDateTime(booking.date, booking.startTime).getTime() - now.getTime()) / 3_600_000
  const percent: 100 | 50 =
    booking.cancellationRefundPercentage != null
      ? (booking.cancellationRefundPercentage >= 100 ? 100 : 50)
      : (!reprogramado && hoursLeft >= 24 ? 100 : 50)

  const motivo: RefundMotivo = percent === 100 ? "con_anticipacion" : reprogramado ? "reprogramado" : "menos_de_24hs"

  return { percent, amount: Math.round((price * percent) / 100), motivo }
}
