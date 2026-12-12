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
export type RescheduleBlockedReason = 'estado' | 'sin_reprogramaciones' | 'turno_empezado';

/**
 * Estado de la calificación de un turno finalizado (CU010):
 * - `pending`   → todavía se puede calificar (48 hs desde la finalización)
 * - `rated`     → ya se calificó
 * - `not_rated` → venció el plazo de 48 hs sin calificación (flujo 4A)
 * null si el turno no está finalizado.
 */
export type ReviewStatus = 'pending' | 'rated' | 'not_rated';

/** Quién canceló un turno (App\\Enums\\BookingCancelledBy en el backend). */
export type BookingCancelledBy = 'client' | 'local' | 'therapist' | 'system';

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
    /** ISO 8601 (UTC). Límite máximo al reprogramar (original + 14 días), calculado por el backend. */
    maxRescheduleAt?: string | null;
    /** Calculado por el backend: si hoy se puede reprogramar este turno (R4). */
    canReschedule?: boolean;
    /** Motivo cuando `canReschedule` es false; null si se puede. */
    rescheduleBlockedReason?: RescheduleBlockedReason | null;
    /** ISO 8601 (UTC). Hasta cuándo se puede pedir la reprogramación (15 minutos después del inicio). */
    rescheduleDeadlineAt?: string | null;
    /** R2/R3/R4: % que se le devolvería al cliente si cancela ahora (calculado por el backend). */
    cancellationRefundPercentage?: number;
    /** CU014 2A: motivo de la cancelación (null si no hay o el turno no está cancelado). */
    cancellationReason?: string | null;
    /** Quién canceló el turno; null si no está cancelado. */
    cancelledBy?: BookingCancelledBy | null;
    state: BookingState;
    hasReview: boolean;
    /** Calculado por el backend: si hoy se puede calificar este turno (CU010). */
    canReview?: boolean;
    /** ISO 8601 (UTC). Hasta cuándo se puede calificar (48 hs desde la finalización); null si no está finalizado. */
    reviewDeadlineAt?: string | null;
    reviewStatus?: ReviewStatus | null;
    reviewLocalScore: number | null;
    localName: string | null;
    localDireccion: string | null;
    localLocalidad: string | null;
    especialidadNombre: string | null;
    therapistName: string | null;
    createdAt?: string;
    updatedAt?: string;
}
