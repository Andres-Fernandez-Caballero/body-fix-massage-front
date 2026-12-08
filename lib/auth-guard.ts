type Role = 'client' | 'massage_therapist' | string | undefined;

/**
 * Decide qué hace el layout protegido de un grupo de rutas:
 * - "wait": todavía no se leyó la sesión guardada (no redirigir: se perdería el destino).
 * - "redirect": no hay sesión o el rol no corresponde al grupo.
 * - "allow": puede ver las pantallas del grupo.
 */
export function guardDecision(
    { hydrated, authState, role }: { hydrated: boolean; authState: string; role: Role },
    requiredRole: 'client' | 'massage_therapist',
): 'wait' | 'redirect' | 'allow' {
    if (!hydrated) return 'wait';
    if (authState === 'processing') return 'wait';
    if (authState !== 'authenticated' || role !== requiredRole) return 'redirect';
    return 'allow';
}
