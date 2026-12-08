import { resolveApiUrl } from './api-url';

/**
 * En desarrollo (Expo Go) la IP de la Mac en la red local cambia (DHCP) y la
 * app quedaba apuntando a la vieja → "Network Error" en todo. Se usa la IP
 * desde la que Expo Go cargó el bundle (hostUri), que siempre es la actual.
 */
describe('resolveApiUrl', () => {
    it('en desarrollo reemplaza una IP local vieja por la del servidor de Expo', () => {
        expect(resolveApiUrl('http://192.168.68.122:8000', '192.168.68.105:8082', true))
            .toBe('http://192.168.68.105:8000');
    });

    it('conserva el puerto y la ruta del backend', () => {
        expect(resolveApiUrl('http://10.0.0.5:8000/api', '10.0.0.9:8082', true)).toBe('http://10.0.0.9:8000/api');
    });

    it('también reemplaza localhost (el celular no puede llegar al localhost de la Mac)', () => {
        expect(resolveApiUrl('http://localhost:8000', '192.168.1.20:8082', true)).toBe('http://192.168.1.20:8000');
    });

    it('no toca una URL pública (ngrok o producción)', () => {
        expect(resolveApiUrl('https://related-nectar-mutate.ngrok-free.dev', '192.168.68.105:8082', true))
            .toBe('https://related-nectar-mutate.ngrok-free.dev');
    });

    it('fuera de desarrollo no cambia nada', () => {
        expect(resolveApiUrl('http://192.168.68.122:8000', '192.168.68.105:8082', false)).toBe('http://192.168.68.122:8000');
    });

    it('sin hostUri (web o build) deja la URL configurada', () => {
        expect(resolveApiUrl('http://192.168.68.122:8000', undefined, true)).toBe('http://192.168.68.122:8000');
    });

    it('si Expo corre por túnel (hostUri no es IP local) deja la URL configurada', () => {
        expect(resolveApiUrl('http://192.168.68.122:8000', 'abc-anonymous-8082.exp.direct', true)).toBe('http://192.168.68.122:8000');
    });
});
