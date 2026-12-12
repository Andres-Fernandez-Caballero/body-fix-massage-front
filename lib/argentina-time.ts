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
