/**
 * Qué hacer con cada respuesta de GET /bookings/{id}/payment-status (Fase 4, revisión #7).
 *
 * Nunca se confía en el "status" de la URL de retorno del checkout: solo en el backend.
 * - success: pago aprobado y turno confirmado.
 * - refunded: el turno se canceló y el pago se devolvió (p. ej. el horario ya lo tomó otro).
 * - failure: Mercado Pago rechazó el pago.
 * - keep-polling: todavía no se sabe; volver a consultar.
 */
export type PollStep = 'success' | 'refunded' | 'failure' | 'keep-polling';

export interface PaymentStatusResult {
    state: string;
    payment_status: 'approved' | 'rejected' | 'pending' | 'refunded';
}

export function nextPollStep(result: PaymentStatusResult): PollStep {
    if (result.payment_status === 'approved' && (result.state === 'confirmed' || result.state === 'completed')) {
        return 'success';
    }
    if (result.payment_status === 'refunded') return 'refunded';
    if (result.payment_status === 'rejected') return 'failure';
    return 'keep-polling';
}
