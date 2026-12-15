// El turno se guarda en hora de Argentina (como el backend). Jest corre en UTC
// (jest.global-setup.js), como el emulador de Android: no tiene que cambiar el resultado.

import { Booking } from "@/contracts/models/booking.interface"
import { argentinaDateTime, formatArgentinaDateTime, formatArgentinaTime } from "./argentina-time"
import { hasBookingStarted } from "./booking-cancellation"
import { getRescheduleBlockedReason } from "./booking-reschedule"

const booking = (date: string, startTime: string): Booking => ({
  id: 1, therapistId: 1, announcementId: null, localId: 1, especialidadId: 1,
  date, startTime, endTime: startTime, price: 100, notes: null,
  state: { name: "confirmed", label: "Confirmado", description: "" },
  hasReview: false, reviewLocalScore: null, localName: null, localDireccion: null,
  localLocalidad: null, especialidadNombre: null, therapistName: null,
  remainingReschedules: 1,
})

// 15:56 en Argentina = 18:56 UTC
const ahora = new Date("2026-12-12T18:56:00Z")

describe("hora de Argentina sin importar la zona del teléfono", () => {
  it("interpreta fecha y hora del turno en Argentina (UTC-3)", () => {
    expect(argentinaDateTime("2026-12-12", "16:00:00").toISOString()).toBe("2026-12-12T19:00:00.000Z")
  })

  it("CU007: un turno de hoy a las 16 no empezó a las 15:56 de Argentina (se puede cancelar)", () => {
    expect(hasBookingStarted(booking("2026-12-12", "16:00:00"), ahora)).toBe(false)
    expect(hasBookingStarted(booking("2026-12-12", "15:00:00"), ahora)).toBe(true)
  })

  it("R4: el corte de las 12 horas antes del inicio se mide en hora de Argentina", () => {
    // 15:56 en Argentina: un turno a las 03:57 del día siguiente todavía se puede y uno a las 03:56 ya no
    expect(getRescheduleBlockedReason(booking("2026-12-13", "03:57:00"), ahora)).toBeNull()
    expect(getRescheduleBlockedReason(booking("2026-12-13", "03:56:00"), ahora)).toBe("menos_de_12_horas")
  })
})

describe("formatArgentinaDateTime (fecha y hora de los avisos)", () => {
  it("muestra día/mes/año y hora de 24 hs en Argentina, aunque el teléfono esté en UTC", () => {
    // 14:32 UTC = 11:32 en Argentina
    expect(formatArgentinaDateTime("2026-12-12T14:32:01.000000Z")).toBe("12/12/2026 11:32")
    // 01:00 UTC del 11/12 = 22:00 del 10/12 en Argentina
    expect(formatArgentinaDateTime("2026-12-11T01:00:07.000000Z")).toBe("10/12/2026 22:00")
  })

  it("la hora sola también va en Argentina", () => {
    expect(formatArgentinaTime("2026-12-12T14:32:01.000000Z")).toBe("11:32")
  })
})
