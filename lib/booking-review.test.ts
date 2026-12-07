import { Booking } from "@/contracts/models/booking.interface"
import {
  canReviewBooking,
  formatReviewDeadline,
  getReviewBlockedMessage,
  getReviewDeadlineMessage,
  getReviewStatus,
  REVIEW_EXPIRED_MESSAGE,
} from "./booking-review"

// Plazo en hora local del dispositivo (sin "Z") para que el test no dependa del TZ.
const DEADLINE = "2026-12-12T11:00:00"

const completed: Booking = {
  id: 1,
  therapistId: 1,
  announcementId: null,
  localId: 1,
  especialidadId: 1,
  date: "2026-12-10",
  startTime: "10:00:00",
  endTime: "11:00:00",
  price: 100,
  notes: null,
  state: { name: "completed", label: "Finalizado", description: "" },
  hasReview: false,
  canReview: true,
  reviewDeadlineAt: DEADLINE,
  reviewStatus: "pending",
  reviewLocalScore: null,
  localName: null,
  localDireccion: null,
  localLocalidad: null,
  especialidadNombre: null,
  therapistName: null,
}

const at = (iso: string) => new Date(iso)

describe("CU010: ventana de 48 hs para calificar", () => {
  it("formatea el plazo como dd/mm hh:mm", () => {
    expect(formatReviewDeadline("2026-03-05T09:07:00")).toBe("05/03 09:07")
  })

  it("permite calificar dentro del plazo y muestra hasta cuándo", () => {
    const now = at("2026-12-11T10:00:00")
    expect(canReviewBooking(completed, now)).toBe(true)
    expect(getReviewDeadlineMessage(completed, now)).toBe("Podés calificar hasta el 12/12 11:00")
    expect(getReviewBlockedMessage(completed, now)).toBeNull()
  })

  it("a las 48 hs exactas todavía se puede", () => {
    expect(canReviewBooking(completed, at(DEADLINE))).toBe(true)
  })

  it("respeta canReview false del backend", () => {
    const booking = { ...completed, canReview: false, reviewStatus: "not_rated" as const }
    expect(canReviewBooking(booking, at("2026-12-11T10:00:00"))).toBe(false)
    expect(getReviewBlockedMessage(booking)).toBe(REVIEW_EXPIRED_MESSAGE)
    expect(getReviewDeadlineMessage(booking)).toBeNull()
  })

  it("si el plazo venció con la pantalla abierta, ya no ofrece calificar", () => {
    const now = at("2026-12-12T11:00:01")
    expect(canReviewBooking(completed, now)).toBe(false)
    expect(getReviewStatus(completed, now)).toBe("not_rated")
    expect(getReviewBlockedMessage(completed, now)).toBe(REVIEW_EXPIRED_MESSAGE)
  })

  it("un turno ya calificado no se puede volver a calificar", () => {
    const booking = { ...completed, hasReview: true, canReview: false, reviewStatus: "rated" as const }
    expect(canReviewBooking(booking)).toBe(false)
    expect(getReviewBlockedMessage(booking)).toBe("Este turno ya fue calificado.")
  })

  it("un turno no finalizado no se puede calificar", () => {
    const booking: Booking = {
      ...completed,
      state: { name: "confirmed", label: "Confirmado", description: "" },
      canReview: false,
      reviewDeadlineAt: null,
      reviewStatus: null,
    }
    expect(canReviewBooking(booking)).toBe(false)
    expect(getReviewStatus(booking)).toBeNull()
    expect(getReviewBlockedMessage(booking)).toBe("Solo se pueden calificar turnos finalizados.")
  })

  it("sin los campos nuevos (backend viejo) usa hasReview como antes", () => {
    const { canReview, reviewDeadlineAt, reviewStatus, ...legacy } = completed
    expect(canReviewBooking(legacy as Booking)).toBe(true)
    expect(canReviewBooking({ ...(legacy as Booking), hasReview: true })).toBe(false)
  })
})
