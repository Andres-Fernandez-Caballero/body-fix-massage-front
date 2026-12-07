import { z } from 'zod';

export const LoginSchema = z.object({
    email: z.email('Ingresá un email válido.'),
    password: z.string().min(1, 'Ingresá tu contraseña.'),
});

export type LoginSchemaType = z.infer<typeof LoginSchema>;