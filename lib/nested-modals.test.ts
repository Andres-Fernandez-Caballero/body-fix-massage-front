/**
 * En iOS no se puede presentar un <Modal> mientras otro está visible si son
 * HERMANOS: el segundo no aparece y el botón parece "no andar". Los modales
 * que se abren desde el detalle del turno (confirmar cancelación y
 * reprogramar) tienen que ir ANIDADOS dentro del <Modal> del detalle.
 */
import fs from 'fs';
import path from 'path';

const BOOKINGS = path.join(__dirname, '..', 'app', '(client)', '(tabs)', 'bookings.tsx');

/** Rango [inicio, fin] del primer <Modal ...> ... </Modal> que empieza en `from`, respetando anidamiento. */
function modalRange(src: string, from: number): [number, number] {
    const re = /<Modal\b|<\/Modal>/g;
    re.lastIndex = from;
    let depth = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(src))) {
        depth += m[0] === '</Modal>' ? -1 : 1;
        if (depth === 0) return [from, m.index];
    }
    return [from, -1];
}

describe('modales del detalle del turno (Mis turnos)', () => {
    const src = fs.readFileSync(BOOKINGS, 'utf8');
    const detailStart = src.indexOf('<Modal', src.indexOf('function BookingDetailModal'));
    const [, detailEnd] = modalRange(src, detailStart);

    it('el modal de confirmar la cancelación está dentro del modal del detalle', () => {
        const confirm = src.indexOf('visible={showCancelConfirm}');
        expect(confirm).toBeGreaterThan(detailStart);
        expect(confirm).toBeLessThan(detailEnd);
    });

    it('el modal de reprogramar está dentro del modal del detalle', () => {
        const reschedule = src.indexOf('<RescheduleBookingModal', detailStart);
        expect(reschedule).toBeGreaterThan(detailStart);
        expect(reschedule).toBeLessThan(detailEnd);
    });
});
