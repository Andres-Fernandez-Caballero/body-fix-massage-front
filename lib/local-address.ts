/**
 * CU006/CU015: dirección del local con su piso o depto. (opcional), por
 * ejemplo "Av. Las Heras 2100, piso 1° A". Si el local escribió algo que no
 * empieza con un número ("PB", "Local 4"), se muestra tal cual.
 */
export function direccionConPiso(local: { direccion: string; piso?: string | null }): string {
    const piso = (local.piso ?? "").trim().replace(/^piso\s+/i, "")
    if (!piso) return local.direccion

    return /^\d/.test(piso) ? `${local.direccion}, piso ${piso}` : `${local.direccion}, ${piso}`
}
