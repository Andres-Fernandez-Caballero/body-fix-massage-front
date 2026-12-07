import { Booking, ReviewStatus } from "@/contracts/models/booking.interface"

/** CU010: plazo para calificar un turno desde que se finalizó. */
export const REVIEW_WINDOW_HOURS = 48

export const REVIEW_EXPIRED_MESSAGE = "El plazo para calificar este turno venció (48 hs)."

const pad = (n: number) => String(n).padStart(2, "0")

/** Formatea una fecha ISO como "dd/mm hh:mm" en la hora local del dispositivo. */
export function formatReviewDeadline(iso: string): string {
  const d = new Date(iso)
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/**
 * Estado de la calificación. Usa lo que manda el backend (`reviewStatus`);
 * si falta (backend viejo) lo deduce de hasReview y reviewDeadlineAt.
 */
export function getReviewStatus(booking: Booking, now: Date = new Date()): ReviewStatus | null {
  if (booking.state.name !== "completed") return null
  if (booking.hasReview || booking.reviewStatus === "rated") return "rated"
  if (booking.reviewStatus === "not_rated") return "not_rated"
  if (booking.reviewDeadlineAt && now.getTime() > new Date(booking.reviewDeadlineAt).getTime()) {
    return "not_rated"
  }
  return "pending"
}

/** ¿El cliente puede calificar este turno ahora? Prioriza `canReview` del backend. */
export function canReviewBooking(booking: Booking, now: Date = new Date()): boolean {
  if (booking.canReview !== undefined) {
    // Aunque el backend haya dicho que sí, si la pantalla quedó abierta y el
    // plazo venció mientras tanto, ya no se ofrece.
    if (!booking.canReview) return false
    return getReviewStatus(booking, now) === "pending"
  }
  return getReviewStatus(booking, now) === "pending"
}

/** "Podés calificar hasta el dd/mm hh:mm", o null si no se puede calificar. */
export function getReviewDeadlineMessage(booking: Booking, now: Date = new Date()): string | null {
  if (!canReviewBooking(booking, now) || !booking.reviewDeadlineAt) return null
  return `Podés calificar hasta el ${formatReviewDeadline(booking.reviewDeadlineAt)}`
}

/** Texto explicando por qué no se puede calificar (null si se puede). */
export function getReviewBlockedMessage(booking: Booking, now: Date = new Date()): string | null {
  if (canReviewBooking(booking, now)) return null
  switch (getReviewStatus(booking, now)) {
    case "rated":
      return "Este turno ya fue calificado."
    case "not_rated":
      return REVIEW_EXPIRED_MESSAGE
    case "pending":
      // El backend dijo que no (canReview false) aunque no detectemos el motivo.
      return REVIEW_EXPIRED_MESSAGE
    default:
      return "Solo se pueden calificar turnos finalizados."
  }
}
