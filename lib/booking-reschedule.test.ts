import { Booking } from "@/contracts/models/booking.interface"
import {
  canRescheduleBooking,
  getRescheduleBlockedMessage,
  getRescheduleBlockedReason,
} from "./booking-reschedule"

const baseBooking: Booking = {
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
  remainingReschedules: 1,
  state: { name: "confirmed", label: "Confirmado", description: "" },
  hasReview: false,
  reviewLocalScore: null,
  localName: null,
  localDireccion: null,
  localLocalidad: null,
  especialidadNombre: null,
  therapistName: null,
}

// Hora local del dispositivo, igual que como la app interpreta date + startTime.
// "Ahora" en hora de Argentina, como los turnos
const at = (iso: string) => new Date(`${iso}-03:00`)

describe("R4: reprogramación de turnos", () => {
  describe("cuando el backend manda canReschedule", () => {
    it("permite reprogramar si canReschedule es true", () => {
      const booking = { ...baseBooking, canReschedule: true, rescheduleBlockedReason: null }
      expect(canRescheduleBooking(booking)).toBe(true)
      expect(getRescheduleBlockedMessage(booking)).toBeNull()
    })

    it("respeta el motivo del backend aunque el cálculo local diga otra cosa", () => {
      const booking = { ...baseBooking, canReschedule: false, rescheduleBlockedReason: "menos_de_24hs" as const }
      expect(canRescheduleBooking(booking, at("2026-12-01T10:00:00"))).toBe(false)
      expect(getRescheduleBlockedMessage(booking)).toBe(
        "La reprogramación está disponible hasta 24 hs antes del turno.",
      )
    })

    it("muestra el mensaje de reprogramación ya usada", () => {
      const booking = { ...baseBooking, canReschedule: false, rescheduleBlockedReason: "sin_reprogramaciones" as const }
      expect(getRescheduleBlockedMessage(booking)).toBe("Ya usaste tu reprogramación para este turno.")
    })

    it("usa 'estado' si el backend no informa el motivo", () => {
      const booking = { ...baseBooking, canReschedule: false }
      expect(getRescheduleBlockedReason(booking)).toBe("estado")
    })
  })

  describe("fallback sin canReschedule (backend viejo)", () => {
    it("con 48 hs de anticipación se puede", () => {
      expect(getRescheduleBlockedReason(baseBooking, at("2026-12-08T10:00:00"))).toBeNull()
    })

    it("con exactamente 24 hs se puede", () => {
      expect(getRescheduleBlockedReason(baseBooking, at("2026-12-09T10:00:00"))).toBeNull()
    })

    it("con 23 hs no se puede", () => {
      expect(getRescheduleBlockedReason(baseBooking, at("2026-12-09T11:00:00"))).toBe("menos_de_24hs")
    })

    it("sin reprogramaciones restantes no se puede", () => {
      const booking = { ...baseBooking, remainingReschedules: 0 }
      expect(getRescheduleBlockedReason(booking, at("2026-12-08T10:00:00"))).toBe("sin_reprogramaciones")
    })

    it("un turno no confirmado no se puede reprogramar", () => {
      const booking: Booking = { ...baseBooking, state: { ...baseBooking.state, name: "pending_payment" } }
      expect(getRescheduleBlockedReason(booking, at("2026-12-08T10:00:00"))).toBe("estado")
    })
  })
})
