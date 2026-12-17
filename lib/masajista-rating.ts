/**
 * CU003 (17/12/2026): texto con las estrellas del masajista en "Elegí tu masajista".
 * Devuelve null si el backend no manda los datos (así una versión vieja no muestra nada raro).
 */
export function masajistaRatingLabel(m: { avgScore?: number | null; reviewsCount?: number }): string | null {
  if (m.reviewsCount === undefined) return null
  if (!m.reviewsCount || m.avgScore == null) return "Sin calificaciones todavía"
  return `${m.avgScore.toFixed(1)} (${m.reviewsCount})`
}
