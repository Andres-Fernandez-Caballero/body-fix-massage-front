/**
 * URL del backend. En desarrollo con Expo Go, si la URL configurada apunta a
 * una IP de la red local (o a localhost), se reemplaza el host por la IP desde
 * la que Expo Go cargó la app (`hostUri`, la del QR): así un cambio de IP de
 * la Mac (DHCP) no deja la app sin backend. URLs públicas (ngrok, producción)
 * no se tocan.
 */
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/;

export function resolveApiUrl(configured: string, hostUri: string | undefined | null, isDev: boolean): string {
    if (!isDev || !hostUri) return configured;

    const devHost = hostUri.split(':')[0];
    if (!LOCAL_HOST.test(devHost) || devHost === 'localhost' || devHost === '127.0.0.1') return configured;

    const match = configured.match(/^(https?:\/\/)([^/:]+)(.*)$/);
    if (!match || !LOCAL_HOST.test(match[2])) return configured;

    return `${match[1]}${devHost}${match[3]}`;
}
