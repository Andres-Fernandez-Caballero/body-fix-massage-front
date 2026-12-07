import { ForgotPasswordSchema, ResetPasswordSchema } from './ResetPasswordSchema';

describe('ForgotPasswordSchema', () => {
    it('acepta un email válido', () => {
        expect(ForgotPasswordSchema.safeParse({ email: 'ana@example.com' }).success).toBe(true);
    });

    it.each(['', 'sin-arroba.com', 'usuario@'])('rechaza el email inválido "%s"', (email) => {
        expect(ForgotPasswordSchema.safeParse({ email }).success).toBe(false);
    });
});

describe('ResetPasswordSchema', () => {
    const validPayload = {
        email: 'ana@example.com',
        code: '012345',
        password: 'nuevaClave',
        password_confirmation: 'nuevaClave',
    };

    it('acepta un payload válido (el código puede empezar con 0)', () => {
        expect(ResetPasswordSchema.safeParse(validPayload).success).toBe(true);
    });

    it.each([
        ['12345', 'tiene 5 dígitos'],
        ['1234567', 'tiene 7 dígitos'],
        ['12a456', 'tiene letras'],
        ['', 'está vacío'],
    ])('rechaza el código "%s" porque %s', (code) => {
        const result = ResetPasswordSchema.safeParse({ ...validPayload, code });
        expect(result.success).toBe(false);
    });

    it('rechaza contraseñas de menos de 8 caracteres', () => {
        const result = ResetPasswordSchema.safeParse({
            ...validPayload,
            password: 'corta12',
            password_confirmation: 'corta12',
        });
        expect(result.success).toBe(false);
    });

    it('rechaza cuando la confirmación no coincide', () => {
        const result = ResetPasswordSchema.safeParse({ ...validPayload, password_confirmation: 'otraClave1' });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0]?.path).toContain('password_confirmation');
        }
    });
});
