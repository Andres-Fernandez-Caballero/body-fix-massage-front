export interface BookingState {
    /**
     * - `pending_payment` → awaiting MP payment (never shown in client "Mis turnos")
     * - `pending`         → (legacy) new bookings skip this and go straight to `confirmed`
     * - `confirmed`       → payment approved; booking is active
     * - `completed`       → session finished
     * - `cancelled`       → cancelled (with or without refund)
     * - `expired`         → booking date passed without confirmation
     */
    name: 'pending_payment' | 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'expired';
    label: string;
    description: string;
}

/**
 * Motivo por el que un turno no se puede reprogramar (R4):
 * - `estado`               → no está confirmado y pago
 * - `sin_reprogramaciones` → ya usó la reprogramación permitida
 * - `menos_de_24hs`        → faltan menos de 24 hs para el turno
 */
export type RescheduleBlockedReason = 'estado' | 'sin_reprogramaciones' | 'menos_de_24hs';

export interface Booking {
    id: number;
    therapistId: number | null;
    announcementId: number | null;
    localId: number | null;
    especialidadId: number | null;
    date: string;
    startTime: string;
    endTime: string;
    price: number | null;
    notes: string | null;
    /** Reprogramaciones que le quedan a este turno (0 = no se puede reprogramar). */
    remainingReschedules?: number;
    /** Fecha/hora con la que se creó el turno; no cambia al reprogramar. */
    originalDate?: string | null;
    originalStartTime?: string | null;
    /** ISO 8601 (UTC). Límite máximo al reprogramar (original + 24hs), calculado por el backend. */
    maxRescheduleAt?: string | null;
    /** Calculado por el backend: si hoy se puede reprogramar este turno (R4). */
    canReschedule?: boolean;
    /** Motivo cuando `canReschedule` es false; null si se puede. */
    rescheduleBlockedReason?: RescheduleBlockedReason | null;
    /** ISO 8601 (UTC). Hasta cuándo se puede pedir la reprogramación (24 hs antes del turno). */
    rescheduleDeadlineAt?: string | null;
    state: BookingState;
    hasReview: boolean;
    reviewLocalScore: number | null;
    localName: string | null;
    localDireccion: string | null;
    localLocalidad: string | null;
    especialidadNombre: string | null;
    therapistName: string | null;
    createdAt?: string;
    updatedAt?: string;
}
