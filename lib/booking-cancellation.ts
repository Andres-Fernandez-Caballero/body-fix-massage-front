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
