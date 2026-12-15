import { userLocationScript, centerOnUserScript, withTimeout } from "./map-user-location"

describe("mapa: ubicación del dispositivo", () => {
  it("arma la orden para dibujar el punto azul sin mover el mapa", () => {
    expect(userLocationScript({ latitude: -34.6, longitude: -58.43 })).toBe(
      "window.setUserPosition && window.setUserPosition(-34.6, -58.43, false); true;",
    )
  })

  it("arma la orden para centrar el mapa en el usuario (botón de ubicación)", () => {
    expect(centerOnUserScript({ latitude: -34.6, longitude: -58.43 })).toBe(
      "window.setUserPosition && window.setUserPosition(-34.6, -58.43, true); true;",
    )
  })

  it("no arma ninguna orden si las coordenadas no son válidas", () => {
    expect(userLocationScript({ latitude: NaN, longitude: -58.43 })).toBeNull()
    expect(centerOnUserScript({ latitude: -34.6, longitude: Infinity })).toBeNull()
    expect(userLocationScript({ latitude: 95, longitude: -58.43 })).toBeNull()
    expect(userLocationScript({ latitude: -34.6, longitude: -181 })).toBeNull()
  })
})

describe("mapa: límite de tiempo para buscar la ubicación", () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it("devuelve la ubicación si llega antes del límite", async () => {
    const promise = withTimeout(Promise.resolve("ok"), 8000)
    await expect(promise).resolves.toBe("ok")
  })

  it("falla si la ubicación no llega en el tiempo límite (el botón no queda cargando)", async () => {
    const nuncaResponde = new Promise<string>(() => {})
    const promise = withTimeout(nuncaResponde, 8000)
    jest.advanceTimersByTime(8000)
    await expect(promise).rejects.toThrow("timeout")
  })
})
