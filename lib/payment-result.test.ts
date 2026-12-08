import { nextPollStep } from './payment-result';

/**
 * Fase 4 (revisión #7 / B1): la app no le cree al "status=success" de la URL de
 * retorno (cualquiera puede abrir bodyfix://payment-callback?status=success).
 * Siempre consulta al backend y decide según el estado real del turno.
 */
describe('nextPollStep', () => {
    it('confirma solo si el backend dice que el pago está aprobado y el turno confirmado', () => {
        expect(nextPollStep({ state: 'confirmed', payment_status: 'approved' })).toBe('success');
    });

    it('si el pago se devolvió (p. ej. el horario lo tomó otro) lo informa', () => {
        expect(nextPollStep({ state: 'cancelled', payment_status: 'refunded' })).toBe('refunded');
    });

    it('si MP rechazó el pago muestra el rechazo', () => {
        expect(nextPollStep({ state: 'pending_payment', payment_status: 'rejected' })).toBe('failure');
    });

    it('mientras siga pendiente sigue consultando', () => {
        expect(nextPollStep({ state: 'pending_payment', payment_status: 'pending' })).toBe('keep-polling');
        expect(nextPollStep({ state: 'cancelled', payment_status: 'pending' })).toBe('keep-polling');
    });
});
