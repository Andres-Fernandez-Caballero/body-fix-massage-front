import { Booking } from "@/contracts/models/booking.interface"
import {
  canRescheduleBooking,
  getRescheduleBlockedMessage,
  describeRescheduleLimit,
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
      const booking = { ...baseBooking, canReschedule: false, rescheduleBlockedReason: "turno_empezado" as const }
      expect(canRescheduleBooking(booking, at("2026-12-01T10:00:00"))).toBe(false)
      expect(getRescheduleBlockedMessage(booking)).toBe(
        "La reprogramación está disponible hasta 15 minutos después de que empiece el turno.",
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

    it("R4 (12/12/2026): faltando 1 hora se puede", () => {
      expect(getRescheduleBlockedReason(baseBooking, at("2026-12-10T09:00:00"))).toBeNull()
    })

    it("a los 15 minutos exactos de empezado todavía se puede", () => {
      expect(getRescheduleBlockedReason(baseBooking, at("2026-12-10T10:15:00"))).toBeNull()
    })

    it("a los 16 minutos de empezado ya no se puede", () => {
      expect(getRescheduleBlockedReason(baseBooking, at("2026-12-10T10:16:00"))).toBe("turno_empezado")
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

describe("R4: tope de la nueva fecha (14 días después de la original)", () => {
  it("explica hasta cuándo se puede mover el turno, en hora de Argentina", () => {
    // 24/12 10:00 en Argentina = 13:00 UTC (los tests corren con el reloj en UTC)
    expect(describeRescheduleLimit(new Date("2026-12-24T13:00:00Z"))).toBe(
      "Podés mover el turno hasta el jueves, 24 de diciembre, 10:00 (14 días después del horario original).",
    )
  })
})
