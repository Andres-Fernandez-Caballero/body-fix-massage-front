/**
 * Los turnos se guardan en hora de Argentina (APP_TIMEZONE del backend).
 * Argentina usa UTC-3 todo el año (sin horario de verano), así que fijamos el
 * offset: el resultado es el mismo aunque el teléfono esté en otra zona
 * (p. ej. el emulador de Android, que viene en UTC).
 */
export const ARGENTINA_UTC_OFFSET = "-03:00"

/** Instante de "YYYY-MM-DD" + "HH:mm[:ss]" en hora de Argentina. */
export function argentinaDateTime(date: string, time: string): Date {
  return new Date(`${date}T${time.slice(0, 5)}:00${ARGENTINA_UTC_OFFSET}`)
}

const pad = (n: number) => String(n).padStart(2, "0")

/** Fecha/hora de Argentina de un instante, sin depender de la zona ni del idioma del teléfono. */
function argentinaParts(iso: string | Date) {
  const d = new Date(new Date(iso).getTime() - 3 * 60 * 60 * 1000) // UTC-3, sin horario de verano
  return { day: d.getUTCDate(), month: d.getUTCMonth() + 1, year: d.getUTCFullYear(), hours: d.getUTCHours(), minutes: d.getUTCMinutes() }
}

/** "dd/mm/aaaa hh:mm" en hora de Argentina (p. ej. para los avisos). */
export function formatArgentinaDateTime(iso: string | Date): string {
  const p = argentinaParts(iso)
  return `${pad(p.day)}/${pad(p.month)}/${p.year} ${pad(p.hours)}:${pad(p.minutes)}`
}

/** "hh:mm" en hora de Argentina. */
export function formatArgentinaTime(iso: string | Date): string {
  const p = argentinaParts(iso)
  return `${pad(p.hours)}:${pad(p.minutes)}`
}

/** "YYYY-MM-DD" de hoy en Argentina. */
export function argentinaToday(now: Date = new Date()): string {
  const p = argentinaParts(now)
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`
}
