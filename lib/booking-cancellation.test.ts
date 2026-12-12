import { Booking } from "@/contracts/models/booking.interface"
import { getCancellationInfo, getRefundEstimate, hasBookingStarted } from "./booking-cancellation"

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

describe("getRefundEstimate (R2/R3/R4: reembolso al cancelar)", () => {
  const confirmado: Booking = { ...baseBooking, price: 25000, date: "2026-12-20", startTime: "10:00:00" }
  const ahora = new Date("2026-12-12T10:00:00-03:00")

  it("usa el porcentaje que calcula el backend", () => {
    expect(getRefundEstimate({ ...confirmado, cancellationRefundPercentage: 50 }, ahora)).toEqual({ percent: 50, amount: 12500, motivo: "menos_de_24hs" })
  })

  it("R4: un turno reprogramado devuelve el 50% aunque falten más de 24 hs, y lo explica", () => {
    const reprogramado = { ...confirmado, originalDate: "2026-12-19", originalStartTime: "10:00:00", cancellationRefundPercentage: 50 }
    expect(getRefundEstimate(reprogramado, ahora)).toEqual({ percent: 50, amount: 12500, motivo: "reprogramado" })
  })

  it("R4 sin dato del backend: si cambió la fecha original, 50%", () => {
    const reprogramado = { ...confirmado, originalDate: "2026-12-19", originalStartTime: "10:00:00" }
    expect(getRefundEstimate(reprogramado, ahora)?.percent).toBe(50)
  })

  it("R2/R3 sin reprogramar: 100% con 24 hs o más y 50% con menos", () => {
    expect(getRefundEstimate(confirmado, ahora)).toEqual({ percent: 100, amount: 25000, motivo: "con_anticipacion" })
    expect(getRefundEstimate(confirmado, new Date("2026-12-19T12:00:00-03:00"))?.percent).toBe(50)
  })

  it("no estima nada si el turno no está confirmado o no tiene monto", () => {
    expect(getRefundEstimate({ ...confirmado, state: { ...confirmado.state, name: "pending_payment" } }, ahora)).toBeNull()
    expect(getRefundEstimate({ ...confirmado, price: 0 }, ahora)).toBeNull()
  })
})
