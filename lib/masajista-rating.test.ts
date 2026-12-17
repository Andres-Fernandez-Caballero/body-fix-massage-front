import { masajistaRatingLabel } from "./masajista-rating"

describe("CU003: estrellas del masajista al reservar", () => {
  it("muestra el promedio con un decimal y la cantidad de calificaciones", () => {
    expect(masajistaRatingLabel({ avgScore: 4.666, reviewsCount: 3 })).toBe("4.7 (3)")
    expect(masajistaRatingLabel({ avgScore: 5, reviewsCount: 1 })).toBe("5.0 (1)")
  })

  it("si nadie lo calificó todavía lo dice", () => {
    expect(masajistaRatingLabel({ avgScore: null, reviewsCount: 0 })).toBe("Sin calificaciones todavía")
  })

  it("si el backend no manda los datos (versión vieja) no muestra nada", () => {
    expect(masajistaRatingLabel({})).toBeNull()
  })
})
