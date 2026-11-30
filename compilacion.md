# Instrucciones de compilación

Nuestro entorno:

- **Desarrollo:** Expo Go (no usamos dev client ni la carpeta `android/`).
- **Compilación:** EAS Build (en la nube).

---

## Desarrollo con Expo Go

```powershell
npx expo start --go
```

- `--go` hace falta porque el proyecto tiene `expo-dev-client` instalado; sin el flag, Expo arranca en modo dev client. (También se puede apretar `s` en la terminal para cambiar a Expo Go.)
- Expo Go solo soporta **un SDK por versión**. El proyecto está en **SDK 58**: si Expo Go dice que el proyecto es incompatible, actualizá la app Expo Go desde la tienda.
- Si cambiás algo en `.env` o actualizás dependencias, arrancá limpiando la caché:

  ```powershell
  npx expo start --go -c
  ```

### Variables de entorno en desarrollo

Expo Go toma las variables del archivo `.env` de la raíz del proyecto (`EXPO_PUBLIC_API_URL`, etc.). Se leen **al arrancar Metro**: después de editar `.env` hay que reiniciar con `-c`.

---

## Compilación con EAS

```powershell
# APK / build de producción
eas build --profile production --platform android

# Build interno para pruebas
eas build --profile preview --platform android
```

EAS genera la carpeta `android/` en la nube a partir de `app.json`. **No hace falta correr `expo prebuild` antes**, y la carpeta `android/` local (si existe) se ignora porque está en `.gitignore`.

### ⚠️ Variables de entorno en EAS

**EAS no usa nuestro `.env`**: el archivo está en `.gitignore` y no se sube al build. Si no se configuran en EAS, la app compilada sale **sin `EXPO_PUBLIC_API_URL`**.

Las variables se cargan una vez en el servidor de EAS, para el entorno que usa cada perfil:

| Perfil (`eas.json`) | Entorno de EAS |
|---|---|
| `production`  | `production`  |
| `preview`     | `preview`     |
| `development` | `development` |

Crear una variable:

```powershell
eas env:create --name EXPO_PUBLIC_API_URL --value https://tu-api --environment production --visibility plaintext
```

Ver las variables cargadas:

```powershell
eas env:list --environment production
```

Cambiar un valor existente:

```powershell
eas env:update --variable-name EXPO_PUBLIC_API_URL --value https://nueva-api --environment production
```

> Las variables `EXPO_PUBLIC_*` quedan **dentro del código de la app** al compilar: cualquiera puede leerlas. No guardar ahí claves secretas.
> Si se cambia una variable, hay que **volver a compilar** para que el cambio llegue a la app.

---

## Despliegue web en Hostinger

La web se publica en un **subdominio** (por ejemplo `app.bodyfixtesis.com`), porque `bodyfixtesis.com` es la API.

### 1. Generar el build

```powershell
npx expo export --platform web --output-dir dist --clear
```

- Genera la carpeta `dist/` con la app lista para subir.
- `--clear` limpia la caché, para que no queden valores viejos.
- Toma las variables del `.env` local: antes de compilar, verificá que `EXPO_PUBLIC_API_URL` apunte a producción.
- Incluye el `.htaccess` de `public/`, que hace funcionar las rutas internas (`/bookings`, etc.) en Apache.

### 2. Armar el zip

```powershell
Remove-Item bodyfix-web.zip -ErrorAction SilentlyContinue; tar -a -cf bodyfix-web.zip -C dist (Get-ChildItem dist -Force -Name)
```

> No usar "Comprimir" de Windows ni `Compress-Archive`: guardan las rutas con `\` y en el servidor las carpetas se rompen.

### 3. Subir a Hostinger

1. hPanel → **Sitios web** → **Administrador de archivos** → carpeta pública del subdominio (ej. `domains/app.bodyfixtesis.com/public_html/`).
2. Borrar el contenido anterior.
3. Subir `bodyfix-web.zip` → clic derecho → **Extraer** ahí mismo → borrar el zip.
4. Verificar que `index.html`, `.htaccess`, `_expo/` y `assets/` queden **directamente** en `public_html/` (sin una carpeta `dist/` en el medio).

### 4. Probar

Abrir el subdominio, iniciar sesión y **recargar la página estando en "Mis turnos"**: si no da 404, está todo bien.

> Si es la primera vez que se publica en ese subdominio, el backend tiene que permitirlo en `config/cors.php` (`allowed_origins`) y hay que correr `php artisan config:clear`.

---

## Opcional: generar la carpeta `android/` localmente

No es parte de nuestro flujo; solo sirve para inspeccionar o compilar el proyecto nativo en la PC.

```powershell
npx expo prebuild --clean --platform android
```
