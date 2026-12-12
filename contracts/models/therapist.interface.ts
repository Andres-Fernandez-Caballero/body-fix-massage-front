/** App del masajista: los mismos datos que muestra el portal /app. */
export type TherapistBookingState = 'pending_payment' | 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'expired';

export interface TherapistBooking {
    id: number;
    clientName: string | null;
    /** YYYY-MM-DD */
    date: string;
    /** HH:mm */
    startTime: string;
    endTime: string;
    especialidad: string | null;
    price: number | null;
    /** El cliente tiene un pago aprobado (si se cancela, R1: reembolso del 100%). */
    paid: boolean;
    state: { name: TherapistBookingState; label: string };
    cancellationReason: string | null;
    /** CU010: confirmado y ya empezó. */
    canComplete: boolean;
    /** CU014: confirmado y todavía no empezó. */
    canCancel: boolean;
}

export interface TherapistMe {
    nombre: string;
    apellido: string | null;
    email: string;
    fotoUrl: string | null;
    localNombre: string | null;
    /** CU024: tiene que cambiar la contraseña temporal antes de seguir. */
    mustChangePassword: boolean;
    localSuspendido: boolean;
}
