/**
 * Análisis estático de la navegación: toda ruta que la app usa en
 * router.push/replace/navigate, en `pathname:` o en <Redirect href> tiene que
 * ser ABSOLUTA (empezar con "/") y existir como archivo en app/.
 *
 * Motivo: una ruta relativa como "(client)/explorer" se resuelve contra la
 * pantalla actual (desde /local/1 terminaba en /local/explorer) y mandaba al
 * cliente de vuelta a Explorar al tocar un local.
 */
import fs from 'fs';
import path from 'path';

const APP_DIR = path.join(__dirname, '..', 'app');
const SRC_DIRS = ['app', 'components', 'hooks', 'lib', 'data'].map(d => path.join(__dirname, '..', d));

function walk(dir: string): string[] {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(full);
        return /\.(tsx?|jsx?)$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [full] : [];
    });
}

/** Rutas existentes, con y sin grupos: "/(client)/local/[id]" y "/local/[id]". */
function existingRoutes(): Set<string> {
    const routes = new Set<string>();
    for (const file of walk(APP_DIR)) {
        const rel = path.relative(APP_DIR, file).replace(/\\/g, '/').replace(/\.(tsx?|jsx?)$/, '');
        const name = path.basename(rel);
        if (name.startsWith('_') || name.startsWith('+')) continue;
        const withGroups = '/' + rel.replace(/(^|\/)index$/, '');
        routes.add(withGroups === '/' ? '/' : withGroups.replace(/\/$/, ''));
        const withoutGroups = withGroups.replace(/\/\([^)]+\)/g, '') || '/';
        routes.add(withoutGroups);
    }
    return routes;
}

/** Devuelve el texto entre el paréntesis/llave que abre en `open` y su cierre, ignorando strings. */
function balanced(src: string, open: number): string {
    const pairs: Record<string, string> = { '(': ')', '{': '}' };
    const close = pairs[src[open]];
    let depth = 0;
    let quote: string | null = null;
    for (let i = open; i < src.length; i++) {
        const c = src[i];
        if (quote) {
            if (c === '\\') i++;
            else if (c === quote) quote = null;
        } else if (c === '"' || c === "'" || c === '`') quote = c;
        else if (c === src[open]) depth++;
        else if (c === close && --depth === 0) return src.slice(open + 1, i);
    }
    return '';
}

/** Literales que son el VALOR de la expresión (al inicio o después de ? / :), no los de la condición. */
function valueLiterals(expr: string): string[] {
    return [...expr.matchAll(/(?:^|[?:])\s*(["'`])((?:(?!\1).)+)\1/g)].map(x => x[2]);
}

function usedRoutes(): { file: string; route: string }[] {
    const found: { file: string; route: string }[] = [];
    for (const file of SRC_DIRS.flatMap(walk)) {
        const src = fs.readFileSync(file, 'utf8');
        const rel = path.relative(path.join(__dirname, '..'), file);
        const add = (routes: string[]) => routes.forEach(route => found.push({ file: rel, route }));

        // router.push/replace/navigate("…") o (cond ? "…" : "…"); los objetos se cubren con pathname
        for (const m of src.matchAll(/router\.(?:push|replace|navigate)\(/g)) {
            const arg = balanced(src, m.index! + m[0].length - 1).trim();
            if (!arg.startsWith('{')) add(valueLiterals(arg));
        }
        for (const m of src.matchAll(/pathname:\s*(["'`])([^"'`]+)\1/g)) add([m[2]]);
        // <Redirect href="…" /> o href={cond ? "…" : "…"}
        for (const m of src.matchAll(/<Redirect[^>]*?href=/g)) {
            const at = m.index! + m[0].length;
            add(src[at] === '{' ? valueLiterals(balanced(src, at).trim()) : valueLiterals(src.slice(at, src.indexOf('/>', at))));
        }
    }
    return found;
}

describe('rutas de la app', () => {
    const routes = existingRoutes();
    const used = usedRoutes();

    it('encuentra rutas usadas en el código (sanity check)', () => {
        expect(used.length).toBeGreaterThan(20);
        expect(routes.has('/(client)/local/[id]')).toBe(true);
    });

    it('todas las rutas de navegación son absolutas', () => {
        const relativas = used.filter(u => !u.route.startsWith('/'));
        expect(relativas).toEqual([]);
    });

    it('ninguna pestaña se esconde con href: null (expo-router 58 las redirige a la primera pestaña)', () => {
        // Las pantallas que no son pestañas van en el Stack del grupo, fuera de (tabs)/.
        const layouts = walk(APP_DIR).filter(f => path.basename(f).startsWith('_layout'));
        const conHrefNull = layouts
            .filter(f => /href:\s*null/.test(fs.readFileSync(f, 'utf8')))
            .map(f => path.relative(path.join(__dirname, '..'), f));
        expect(conHrefNull).toEqual([]);
    });

    it('todas las rutas de navegación existen en app/', () => {
        const inexistentes = used
            .map(u => ({ ...u, route: u.route.split('?')[0] }))
            .filter(u => u.route.startsWith('/') && !routes.has(u.route));
        expect(inexistentes).toEqual([]);
    });
});
