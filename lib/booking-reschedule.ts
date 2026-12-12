import { Booking, RescheduleBlockedReason } from "@/contracts/models/booking.interface"
import { argentinaDateTime } from "./argentina-time"

/** R4 (12/12/2026): se puede reprogramar hasta 15 minutos después del inicio del turno. */
export const RESCHEDULE_GRACE_MINUTES_AFTER_START = 15

const MINUTE_MS = 60 * 1000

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
  if (now.getTime() > start.getTime() + RESCHEDULE_GRACE_MINUTES_AFTER_START * MINUTE_MS) return "turno_empezado"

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
    case "turno_empezado":
      return "La reprogramación está disponible hasta 15 minutos después de que empiece el turno."
    default:
      return "Solo se pueden reprogramar turnos confirmados y pagos."
  }
}

/** R4 (12/12/2026): la nueva fecha puede quedar hasta 14 días después de la original (lo valida el backend). */
export const RESCHEDULE_MAX_DAYS_AFTER_ORIGINAL = 14

/** Texto con el tope para mover el turno (`maxRescheduleAt` del backend), en hora de Argentina. */
export function describeRescheduleLimit(maxAt: Date): string {
  const fecha = maxAt.toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  })
  return `Podés mover el turno hasta el ${fecha} (${RESCHEDULE_MAX_DAYS_AFTER_ORIGINAL} días después del horario original).`
}
