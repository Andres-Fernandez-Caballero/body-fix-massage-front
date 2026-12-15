/**
 * Tab Mapa: la ubicación del dispositivo se obtiene con expo-location (desde la
 * app) y se le pasa al mapa del WebView. Dentro del WebView, Android bloquea
 * navigator.geolocation porque el HTML se carga como contenido local.
 */
export type Coords = { latitude: number; longitude: number }

function isValid({ latitude, longitude }: Coords): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  )
}

function script(coords: Coords, center: boolean): string | null {
  if (!isValid(coords)) return null
  return `window.setUserPosition && window.setUserPosition(${coords.latitude}, ${coords.longitude}, ${center}); true;`
}

/** Dibuja (o mueve) el punto azul del usuario sin cambiar la vista del mapa. */
export function userLocationScript(coords: Coords): string | null {
  return script(coords, false)
}

/** Dibuja el punto azul y centra el mapa en él (botón de ubicación). */
export function centerOnUserScript(coords: Coords): string | null {
  return script(coords, true)
}

/** Tiempo máximo para buscar la ubicación al tocar el botón (en Android puede no responder nunca). */
export const LOCATE_TIMEOUT_MS = 8000

/** Rechaza con "timeout" si la promesa no se resuelve en `ms` milisegundos. */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms)
    promise.then(
      value => {
        clearTimeout(timer)
        resolve(value)
      },
      error => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}
