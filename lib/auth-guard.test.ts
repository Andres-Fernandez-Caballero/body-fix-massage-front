import { guardDecision } from './auth-guard';

describe('guardDecision', () => {
    it('espera mientras no se leyó la sesión guardada (no pierde el destino al abrir la app)', () => {
        expect(guardDecision({ hydrated: false, authState: 'unauthorized', role: undefined }, 'client')).toBe('wait');
    });

    it('redirige si no hay sesión', () => {
        expect(guardDecision({ hydrated: true, authState: 'unauthorized', role: undefined }, 'client')).toBe('redirect');
    });

    it('redirige a un masajista que intenta entrar a pantallas del cliente (y viceversa)', () => {
        expect(guardDecision({ hydrated: true, authState: 'authenticated', role: 'massage_therapist' }, 'client')).toBe('redirect');
        expect(guardDecision({ hydrated: true, authState: 'authenticated', role: 'client' }, 'massage_therapist')).toBe('redirect');
    });

    it('deja pasar al rol correcto', () => {
        expect(guardDecision({ hydrated: true, authState: 'authenticated', role: 'client' }, 'client')).toBe('allow');
        expect(guardDecision({ hydrated: true, authState: 'authenticated', role: 'massage_therapist' }, 'massage_therapist')).toBe('allow');
    });
});
