import { parsePaymentReturn } from './payment-return'

describe('parsePaymentReturn', () => {
    it('lee el resultado de la URL de Expo Go', () => {
        expect(parsePaymentReturn('exp://192.168.68.122:8082/--/payment-callback?status=success&booking_id=12'))
            .toEqual({ status: 'success', bookingId: 12 })
    })

    it('lee el resultado de la URL de un build', () => {
        expect(parsePaymentReturn('bodyfix://payment-callback?status=failure&booking_id=7'))
            .toEqual({ status: 'failure', bookingId: 7 })
    })

    it('acepta los estados propios de Mercado Pago', () => {
        expect(parsePaymentReturn('bodyfix://payment-callback?status=approved&booking_id=1')?.status).toBe('success')
        expect(parsePaymentReturn('bodyfix://payment-callback?status=rejected&booking_id=1')?.status).toBe('failure')
    })

    it('sin estado conocido queda pendiente (la app consulta el pago)', () => {
        expect(parsePaymentReturn('bodyfix://payment-callback?booking_id=3')).toEqual({ status: 'pending', bookingId: 3 })
    })

    it('sin URL devuelve null', () => {
        expect(parsePaymentReturn(undefined)).toBeNull()
    })
})
