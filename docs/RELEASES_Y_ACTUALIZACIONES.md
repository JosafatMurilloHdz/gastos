# Guía de Firma, Releases por Git y Actualizaciones Automáticas (`JosafatMurilloHdz/gastos`)

Este documento explica cómo generar la llave de firma definitiva de Android, configurar los secretos en GitHub Actions, publicar la primera release `v1.0.0` (y las siguientes) y cómo funciona la actualización automática in-app en Android.

---

## 1. Generación de la llave de firma (`.jks`)

Todas las versiones de **Gastos** publicadas en GitHub Releases deben firmarse con exactamente el mismo archivo Keystore (`.jks`) para que Android permita actualizar directamente sobre la versión instalada **conservando SQLite y SecureStore (PIN, biometría, tema) intactos**.

```bash
keytool -genkey -v \
  -keystore gastos-release-key.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias gastos-release
```

> Guarda una copia de respaldo del archivo `.jks` y sus contraseñas en un gestor personal fuera de GitHub. Nunca agregues `*.jks`, `*.keystore` ni `android/key.properties` al repositorio (ya están excluidos en `.gitignore`).

Para compilar una versión `assembleRelease` firmada localmente, coloca `gastos-release-key.jks` dentro de `android/app/` y crea `android/key.properties`:

```properties
storePassword=TU_CONTRASEÑA_KEYSTORE
keyPassword=TU_CONTRASEÑA_LLAVE
keyAlias=gastos-release
storeFile=gastos-release-key.jks
```

---

## 2. Configuración de GitHub Actions Secrets

En el repositorio `JosafatMurilloHdz/gastos`, entra a **Settings › Secrets and variables › Actions** y registra estos 4 secretos:

1. `GASTOS_KEYSTORE_BASE64`: contenido de `gastos-release-key.jks` codificado en Base64 en una sola línea:
   - **Linux / macOS:** `base64 -w 0 gastos-release-key.jks` (en macOS: `base64 -i gastos-release-key.jks | tr -d '\n'`)
   - **PowerShell (Windows):** `[Convert]::ToBase64String([IO.File]::ReadAllBytes("gastos-release-key.jks")) | Set-Clipboard`
2. `GASTOS_KEYSTORE_PASSWORD`: contraseña del almacén de llaves.
3. `GASTOS_KEY_ALIAS`: alias de la llave (ej. `gastos-release`).
4. `GASTOS_KEY_PASSWORD`: contraseña de la llave privada.

---

## 3. Transición única hacia `v1.0.0` (si ya tienes un APK previo instalado)

Si en tu teléfono ya tenías instalado un APK compilado localmente con `debug.keystore` o con EAS Build, Android rechazará instalar encima el APK firmado con tu nuevo `gastos-release-key.jks` (porque la firma criptográfica cambia).

Haz esta migración **una sola vez**:

1. En tu app actual, ve a **Ajustes › Respaldo › Exportar respaldo** y guarda el archivo `.json`.
2. Desinstala la versión previa de Gastos.
3. Instala `gastos-1.0.0.apk` desde GitHub Releases.
4. Abre la app, crea tu PIN y ve a **Ajustes › Respaldo › Restaurar respaldo** para importar tu `.json`.

A partir de `v1.0.0`, todas las releases futuras (`v1.0.1`, `v1.1.0`, etc.) se instalarán directamente encima **sin perder ningún dato ni configuración**.

---

## 4. Publicación de una nueva release (empezando por `v1.0.0`)

Usa el script `npm run release`, que valida rama `main`, árbol limpio, `npm run tsc`, sincroniza `package.json` + `app.json` (`version` y `android.versionCode`), crea el commit y la etiqueta anotada `vX.Y.Z`:

### Primera release (`v1.0.0`)

```bash
npm run release -- 1.0.0 --notes "Primera versión estable de Gastos con actualizaciones automáticas."
git push origin main --follow-tags
```

### Siguientes releases (`patch`, `minor`, `major` o versión explícita)

```bash
# Ejemplo: 1.0.0 -> 1.0.1 (incrementa versionCode automáticamente)
npm run release -- patch --notes "Mejoras de estabilidad y correcciones menores." --push

# Ejemplo: 1.0.1 -> 1.1.0
npm run release -- minor --notes "Nueva función de presupuestos mensuales." --push
```

> Puedes añadir `--dry-run` para previsualizar los cambios sin modificar archivos ni etiquetas.

Al recibir el tag `v*.*.*`, `.github/workflows/release-apk.yml`:
1. Instala dependencias con `npm ci` (reaplicando `patch-package`) y corre `npm run tsc`.
2. Verifica que `package.json`, `app.json` (`version` y `versionCode`) y el tag coincidan exactamente.
3. Ejecuta `npm run prebuild:android:force`, inyecta el keystore desde Secrets y compila el APK ARM64 (`arm64-v8a`) firmado.
4. Genera `gastos-<version>.apk`, calcula su `SHA-256` y crea `version.json`.
5. Publica la GitHub Release con ambos archivos y limpia las llaves temporales del runner.

---

## 5. Cómo funciona la actualización automática en Android

- **Comprobación silenciosa al abrir:** al desbloquear la app (una vez por sesión y respetando un intervalo mínimo de **12 horas**), `UpdateService` consulta la última release de GitHub (`api.github.com`, con fallback automático a `github.com/.../releases/latest/download/version.json` si hay rate-limit).
- **Aviso discreto:** si existe un `versionCode` superior, muestra un banner compacto en la parte superior (*"Nueva versión disponible: vX.Y.Z · Ver"*) sin interrumpir el registro rápido de gastos.
- **Búsqueda manual:** en **Ajustes › Actualizaciones › Buscar actualizaciones de Gastos** puedes forzar la comprobación en cualquier momento.
- **Instalación segura:**
  1. Verifica el permiso `REQUEST_INSTALL_PACKAGES` (*Instalar apps desconocidas*); si falta, abre la pantalla exacta de Ajustes de Android sin volver a bloquear la app con PIN al regresar.
  2. Descarga el APK en `cache/ota_updates/` mostrando el progreso.
  3. Valida el origen HTTPS (solo `github.com` / `githubusercontent.com`) y verifica obligatoriamente el `SHA-256` en streaming nativo (Kotlin) antes de abrir `PackageInstaller` vía `FileProvider`.
  4. Al reiniciar la app ya actualizada, los `.apk` residuales del caché se eliminan automáticamente.
