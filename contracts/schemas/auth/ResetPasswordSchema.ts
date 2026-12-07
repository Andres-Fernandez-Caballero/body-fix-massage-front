import { z } from 'zod';

// CU004 "Recuperar contraseña": paso 1, pedir el código por mail.
export const ForgotPasswordSchema = z.object({
    email: z.email('Ingresá un email válido.'),
});

export type ForgotPasswordSchemaType = z.infer<typeof ForgotPasswordSchema>;

// CU004: paso 2, código de 6 dígitos + contraseña nueva (mínimo 8, igual que el backend).
export const ResetPasswordSchema = z.object({
    email: z.email('Ingresá un email válido.'),
    code: z.string().regex(/^\d{6}$/, 'El código tiene 6 números.'),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    password_confirmation: z.string().min(1, 'Repetí la contraseña nueva.'),
}).refine((data) => data.password === data.password_confirmation, {
    message: 'Las contraseñas no coinciden.',
    path: ['password_confirmation'],
});

export type ResetPasswordSchemaType = z.infer<typeof ResetPasswordSchema>;
