import { direccionConPiso } from "./local-address"

// CU006/CU015: la app muestra el piso o depto. del local junto a la dirección.
describe("direccionConPiso", () => {
    it("agrega el piso a la dirección", () => {
        expect(direccionConPiso({ direccion: "Av. Las Heras 2100", piso: "1° A" })).toBe("Av. Las Heras 2100, piso 1° A")
    })

    it("sin piso devuelve solo la dirección", () => {
        expect(direccionConPiso({ direccion: "Defensa 900", piso: null })).toBe("Defensa 900")
        expect(direccionConPiso({ direccion: "Defensa 900", piso: "  " })).toBe("Defensa 900")
        expect(direccionConPiso({ direccion: "Defensa 900" })).toBe("Defensa 900")
    })

    it("no repite la palabra piso si el local ya la escribió", () => {
        expect(direccionConPiso({ direccion: "Thames 1500", piso: "Piso 3" })).toBe("Thames 1500, piso 3")
    })

    it("planta baja u otros textos se muestran tal cual", () => {
        expect(direccionConPiso({ direccion: "Thames 1500", piso: "PB" })).toBe("Thames 1500, PB")
        expect(direccionConPiso({ direccion: "Thames 1500", piso: "Local 4" })).toBe("Thames 1500, Local 4")
    })
})
