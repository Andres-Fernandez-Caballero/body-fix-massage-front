import {
  STATE_FILTERS,
  isAccessBlockedError,
  cancelWarning,
  formatDayLabel,
  formatPrice,
  groupByDate,
  monthGrid,
  monthRange,
  stateColor,
  upcomingBookings,
  validateCancelReason,
  validatePasswordChange,
} from "./therapist-bookings"
import { argentinaToday } from "./argentina-time"
import { TherapistBooking } from "@/contracts/models/therapist.interface"

const turno = (over: Partial<TherapistBooking> = {}): TherapistBooking => ({
  id: 1,
  clientName: "Ana Pérez",
  date: "2026-12-12",
  startTime: "15:00",
  endTime: "16:00",
  especialidad: "Descontracturante",
  price: 25000,
  paid: true,
  state: { name: "confirmed", label: "Confirmado" },
  cancellationReason: null,
  canComplete: false,
  canCancel: true,
  ...over,
})

describe("Mis turnos del masajista (mismo portal /app)", () => {
  it("ofrece los mismos filtros de estado que el portal", () => {
    expect(STATE_FILTERS.map((f) => f.label)).toEqual([
      "Todos", "Pago pendiente", "Pendiente", "Confirmado", "Finalizado", "Cancelado", "Expirado",
    ])
    expect(STATE_FILTERS[0].value).toBeNull()
  })

  it("usa los mismos colores por estado que el calendario del portal", () => {
    expect(stateColor("pending")).toBe("#F59E0B")
    expect(stateColor("confirmed")).toBe("#10B981")
    expect(stateColor("completed")).toBe("#6B7280")
    expect(stateColor("cancelled")).toBe("#EF4444")
    expect(stateColor("expired")).toBe("#6B7280")
  })

  it("muestra el monto como en el portal", () => {
    expect(formatPrice(25000)).toBe("$ 25.000")
    expect(formatPrice(null)).toBe("—")
  })

  it("avisa del reembolso del 100% solo si el cliente pagó (R1)", () => {
    expect(cancelWarning(turno({ paid: true }))).toBe(
      "El cliente abonó el turno. Si cancelás, se le reembolsará el 100% por Mercado Pago y se avisará al cliente y al local.",
    )
    expect(cancelWarning(turno({ paid: false }))).toBe("Se avisará al cliente y al local.")
  })

  it("CU014: el motivo de la cancelación tiene entre 10 y 500 caracteres", () => {
    expect(validateCancelReason("")).toBe("Escribí el motivo de la cancelación.")
    expect(validateCancelReason("   corto   ")).toBe("El motivo tiene que tener al menos 10 caracteres.")
    expect(validateCancelReason("a".repeat(501))).toBe("El motivo puede tener hasta 500 caracteres.")
    expect(validateCancelReason("Tengo un problema de salud")).toBeNull()
  })
})

describe("Mi calendario del masajista", () => {
  it("arma la grilla del mes empezando el lunes", () => {
    const semanas = monthGrid(2026, 12)
    expect(semanas[0][0]).toEqual({ date: "2026-11-30", inMonth: false })
    expect(semanas[0][1]).toEqual({ date: "2026-12-01", inMonth: true })
    expect(semanas.every((s) => s.length === 7)).toBe(true)
    expect(semanas[semanas.length - 1][3]).toEqual({ date: "2026-12-31", inMonth: true })
  })

  it("pide a la API solo el rango del mes", () => {
    expect(monthRange(2026, 12)).toEqual({ from: "2026-12-01", to: "2026-12-31" })
    expect(monthRange(2027, 2)).toEqual({ from: "2027-02-01", to: "2027-02-28" })
  })

  it("agrupa los turnos por día, ordenados por horario", () => {
    const grupos = groupByDate([
      turno({ id: 1, date: "2026-12-12", startTime: "15:00" }),
      turno({ id: 2, date: "2026-12-12", startTime: "09:00" }),
      turno({ id: 3, date: "2026-12-13", startTime: "10:00" }),
    ])
    expect(grupos["2026-12-12"].map((b) => b.id)).toEqual([2, 1])
    expect(grupos["2026-12-13"].map((b) => b.id)).toEqual([3])
  })

  it("nombra el día en español sin depender de la zona del teléfono", () => {
    expect(formatDayLabel("2026-12-12")).toBe("Sábado 12/12/2026")
    expect(formatDayLabel("2026-12-14")).toBe("Lunes 14/12/2026")
  })
})

describe("Inicio del masajista", () => {
  it("muestra los próximos turnos confirmados, del más cercano al más lejano", () => {
    const ahora = new Date("2026-12-12T17:30:00-03:00")
    const proximos = upcomingBookings([
      turno({ id: 1, date: "2026-12-12", startTime: "15:00" }), // ya pasó
      turno({ id: 2, date: "2026-12-14", startTime: "10:00" }),
      turno({ id: 3, date: "2026-12-12", startTime: "18:00" }),
      turno({ id: 4, date: "2026-12-13", startTime: "10:00", state: { name: "cancelled", label: "Cancelado" } }),
    ], ahora)
    expect(proximos.map((b) => b.id)).toEqual([3, 2])
  })

  it("hoy se calcula en hora de Argentina", () => {
    // 01:00 UTC del 13/12 todavía es 12/12 en Argentina
    expect(argentinaToday(new Date("2026-12-13T01:00:00Z"))).toBe("2026-12-12")
  })
})

describe("Contraseña del masajista (Mi perfil y contraseña temporal)", () => {
  const ok = { current: "actual-123", password: "nueva-1234", confirmation: "nueva-1234" }

  it("pide la actual, al menos 8 caracteres y que coincidan", () => {
    expect(validatePasswordChange({ ...ok, current: "" })).toBe("Ingresá tu contraseña actual.")
    expect(validatePasswordChange({ ...ok, password: "corta", confirmation: "corta" })).toBe("La nueva contraseña tiene que tener al menos 8 caracteres.")
    expect(validatePasswordChange({ ...ok, confirmation: "otra-1234" })).toBe("Las contraseñas no coinciden.")
    expect(validatePasswordChange(ok)).toBeNull()
  })

  it("CU024: la nueva tiene que ser distinta de la temporal", () => {
    expect(validatePasswordChange({ current: "temporal-1", password: "temporal-1", confirmation: "temporal-1", mustChange: true }))
      .toBe("La nueva contraseña tiene que ser distinta de la temporal.")
  })
})

describe("isAccessBlockedError", () => {
  it("detecta cuando el portal bloquea al masajista (contraseña temporal o local suspendido)", () => {
    expect(isAccessBlockedError({ response: { status: 403, data: { reason: "cambio_de_contrasena" } } })).toBe(true)
    expect(isAccessBlockedError({ response: { status: 403, data: { reason: "local_suspendido" } } })).toBe(true)
  })
  it("no confunde otros errores", () => {
    expect(isAccessBlockedError({ response: { status: 403, data: {} } })).toBe(false)
    expect(isAccessBlockedError({ response: { status: 422, data: { reason: "local_suspendido" } } })).toBe(false)
    expect(isAccessBlockedError(new Error("network"))).toBe(false)
    expect(isAccessBlockedError(undefined)).toBe(false)
  })
})
