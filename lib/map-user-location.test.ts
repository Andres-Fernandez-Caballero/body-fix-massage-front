import { userLocationScript, centerOnUserScript } from "./map-user-location"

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
