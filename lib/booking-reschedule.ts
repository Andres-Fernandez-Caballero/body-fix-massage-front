import { Booking, RescheduleBlockedReason } from "@/contracts/models/booking.interface"
import { argentinaDateTime } from "./argentina-time"

/** R4: anticipación mínima para reprogramar un turno. */
export const RESCHEDULE_MIN_HOURS_BEFORE = 24

const HOUR_MS = 60 * 60 * 1000

/**
 * Motivo por el que no se puede reprogramar, o null si se puede.
 * Usa lo que calcula el backend (`canReschedule` / `rescheduleBlockedReason`);
 * solo recalcula si la respuesta no trae esos campos (backend viejo).
 */
export function getRescheduleBlockedReason(
  booking: Booking,
  now: Date = new Date(),
): RescheduleBlockedReason | null {
  if (booking.canReschedule === true) return null
  if (booking.canReschedule === false) return booking.rescheduleBlockedReason ?? "estado"

  if (booking.state.name !== "confirmed") return "estado"
  if ((booking.remainingReschedules ?? 0) <= 0) return "sin_reprogramaciones"

  const start = argentinaDateTime(booking.date, booking.startTime)
  if (start.getTime() - now.getTime() < RESCHEDULE_MIN_HOURS_BEFORE * HOUR_MS) return "menos_de_24hs"

  return null
}

export function canRescheduleBooking(booking: Booking, now: Date = new Date()): boolean {
  return getRescheduleBlockedReason(booking, now) === null
}

/** Texto para el cliente explicando por qué no puede reprogramar (null si puede). */
export function getRescheduleBlockedMessage(booking: Booking, now: Date = new Date()): string | null {
  switch (getRescheduleBlockedReason(booking, now)) {
    case null:
      return null
    case "sin_reprogramaciones":
      return "Ya usaste tu reprogramación para este turno."
    case "menos_de_24hs":
      return "La reprogramación está disponible hasta 24 hs antes del turno."
    default:
      return "Solo se pueden reprogramar turnos confirmados y pagos."
  }
}
