import { Booking } from "@/contracts/models/booking.interface"
import { getCancellationInfo, hasBookingStarted } from "./booking-cancellation"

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
  state: { name: "confirmed", label: "Confirmado", description: "" },
  hasReview: false,
  reviewLocalScore: null,
  localName: null,
  localDireccion: null,
  localLocalidad: null,
  especialidadNombre: null,
  therapistName: null,
}

const cancelled = (overrides: Partial<Booking> = {}): Booking => ({
  ...baseBooking,
  state: { name: "cancelled", label: "Cancelado", description: "" },
  ...overrides,
})

describe("hasBookingStarted (CU007: no se cancela un turno que ya pasó)", () => {
  it("es false antes de la hora del turno", () => {
    expect(hasBookingStarted(baseBooking, new Date("2026-12-10T09:59:00-03:00"))).toBe(false)
  })

  it("es true justo a la hora del turno y después", () => {
    expect(hasBookingStarted(baseBooking, new Date("2026-12-10T10:00:00-03:00"))).toBe(true)
    expect(hasBookingStarted(baseBooking, new Date("2026-12-11T08:00:00-03:00"))).toBe(true)
  })
})

describe("getCancellationInfo (CU014 2A: motivo de la cancelación)", () => {
  it("devuelve el motivo y quién canceló si el turno está cancelado", () => {
    expect(getCancellationInfo(cancelled({ cancellationReason: "El masajista está enfermo.", cancelledBy: "therapist" })))
      .toEqual({ reason: "El masajista está enfermo.", cancelledByLabel: "El masajista" })
  })

  it("devuelve null si no hay motivo", () => {
    expect(getCancellationInfo(cancelled({ cancellationReason: null }))).toBeNull()
    expect(getCancellationInfo(cancelled({ cancellationReason: "   " }))).toBeNull()
    expect(getCancellationInfo(cancelled())).toBeNull()
  })

  it("devuelve null si el turno no está cancelado", () => {
    expect(getCancellationInfo({ ...baseBooking, cancellationReason: "Algo" })).toBeNull()
  })

  it("no inventa quién canceló si el backend no lo manda", () => {
    expect(getCancellationInfo(cancelled({ cancellationReason: "Cierre del local." })))
      .toEqual({ reason: "Cierre del local.", cancelledByLabel: null })
  })
})
