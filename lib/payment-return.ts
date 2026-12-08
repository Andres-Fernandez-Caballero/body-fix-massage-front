/**
 * Resultado del checkout de Mercado Pago al volver a la app.
 *
 * MP vuelve a /api/v1/payments/mp-return del backend (https, con auto_return) y
 * el backend redirige a la URL de retorno que mandó la app al pagar:
 *   exp://192.168.x.x:8082/--/payment-callback?status=success&booking_id=12  (Expo Go)
 *   bodyfix://payment-callback?status=success&booking_id=12                   (build)
 */
export type PaymentReturnStatus = 'success' | 'failure' | 'pending'

export function parsePaymentReturn(url: string | null | undefined): { status: PaymentReturnStatus; bookingId: number | null } | null {
    if (!url) return null
    const query = url.includes('?') ? url.slice(url.indexOf('?') + 1).split('#')[0] : ''
    const params = new URLSearchParams(query)
    const raw = params.get('status')
    const status: PaymentReturnStatus =
        raw === 'success' || raw === 'approved' ? 'success' :
        raw === 'failure' || raw === 'rejected' || raw === 'cancelled' ? 'failure' :
        'pending'
    const bookingId = Number(params.get('booking_id'))
    return { status, bookingId: Number.isFinite(bookingId) && bookingId > 0 ? bookingId : null }
}
