# Sincronizacion de sesiones de opencode entre equipos

> Como continuar tus sesiones de opencode (`/sessions`) entre el equipo del
> trabajo y el de casa, sin perder nada.

---

## El problema

`opencode` guarda las sesiones (los chats con la IA, su historial, el contexto
de trabajo, etc.) en una carpeta **local** de cada equipo:

```
C:\Users\<usuario>\.local\share\opencode\storage\
```

Esa carpeta NO es parte del proyecto. Clonar el repositorio en otro equipo
trae el codigo, pero **no** trae las sesiones. Cada instalacion de opencode
tiene las suyas propias.

## La solucion: junction + OneDrive

La idea:

1. Mover la carpeta `storage\` de opencode a una carpeta dentro de OneDrive.
2. Crear un **directory junction** (symlink de Windows) en
   `C:\Users\<usuario>\.local\share\opencode\storage` que apunte a esa
   carpeta de OneDrive.
3. opencode no nota la diferencia: sigue leyendo y escribiendo como siempre.
4. OneDrive sincroniza esa carpeta automaticamente entre tus dos equipos.

Resultado: lo que hagas con `/sessions` en un equipo aparece en el otro.

```
Equipo A (trabajo)                OneDrive                  Equipo B (casa)
--------------------------       ---------------           --------------------------
.local/share/opencode/storage <-- junction --> opencode-storage/  <-- junction -- .local/share/opencode/storage
                                                                                  (solo el enlace)
```

## Pasos para el primer equipo (el que ya tiene sesiones)

> Ejecuta esto en PowerShell **como tu usuario normal** (no hace falta admin).

```powershell
# Desde la raiz del proyecto
powershell -ExecutionPolicy Bypass -File .\scripts\sync-opencode-storage.ps1
```

El script:

- Detecta tu carpeta de OneDrive.
- Mueve el contenido de `storage\` a `OneDrive\opencode-storage\`.
- Crea el junction.
- Es **idempotente**: si lo corres dos veces no rompe nada.

## Pasos para el segundo equipo (casa)

1. Instala OneDrive e inicia sesion con **la misma cuenta** que usas en el trabajo.
2. Espera a que la carpeta `opencode-storage\` se descargue de OneDrive
   (en el Explorador de archivos, clic derecho sobre ella > "Siempre
   conservar en este dispositivo" para que no quede solo en la nube).
3. Clona o actualiza el repositorio del proyecto.
4. Ejecuta el mismo script:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\sync-opencode-storage.ps1
   ```

   En este equipo el storage original estara vacio o no existira, asi que el
   script solo creara el junction apuntando a la carpeta de OneDrive (que ya
   tiene tus sesiones del trabajo).

## Verificacion

Despues de ejecutar el script en cualquier equipo:

```powershell
# Debe decir "Junction" y mostrar la ruta de OneDrive
fsutil reparsepoint query "$env:USERPROFILE\.local\share\opencode\storage"

# Para ver todo de un vistazo
Get-ChildItem "$env:USERPROFILE\.local\share\opencode" -Force
```

Y dentro de opencode, `Ctrl+\` o `/sessions` debe mostrar todas las sesiones,
incluidas las del otro equipo (puede tardar unos segundos en sincronizarse
la primera vez).

## Volver atras (rollback)

Si por alguna razon quieres dejar todo como estaba (storage local, sin
sincronizar), ejecuta el script inverso:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\unsync-opencode-storage.ps1
```

Esto copia el contenido del junction de vuelta a la ruta original y elimina
el junction. **No** borra los datos en OneDrive: quedan ahi como respaldo
y los puedes eliminar a mano cuando quieras.

## Precauciones

- **Misma cuenta de OneDrive** en ambos equipos, obligatoriamente.
- **Una sola sesion de opencode abierta a la vez** entre los dos equipos.
  Si abres opencode a la vez en el trabajo y en casa sobre la misma sesion
  podrias tener un conflicto (opencode escribe en `session_diff\` y otros
  archivos). Si necesitas editar el mismo proyecto desde los dos, abre
  sesiones distintas o cierra opencode en un equipo antes de abrirlo en el
  otro.
- **No borres la carpeta de OneDrive a mano** si el junction sigue
  apuntando ahi, o perderas todas las sesiones. Si quieres dejar de
  sincronizar, ejecuta primero el script de rollback.
- **Tamano**: las sesiones pesan poco (decenas de KB a pocos MB por
  sesion), pero si acumulas cientos pueden llegar a ocupar cientos de MB.
  OneDrive tiene 5 GB gratis; si te quedas sin espacio, evalua pagar
  almacenamiento o usar un servicio mas grande (Google Drive, Dropbox).

## Cambiar de servicio en la nube

El script detecta automaticamente la carpeta `OneDrive*` en tu perfil. Si
prefieres Google Drive o Dropbox, edita la linea correspondiente en
`scripts/sync-opencode-storage.ps1`:

```powershell
$oneDriveRoot = '<ruta absoluta a la carpeta sincronizada>'
```

Por ejemplo, para Google Drive for Desktop:

```powershell
$oneDriveRoot = 'C:\Users\jmurillo\Google Drive'
```

## Y el `opencode.json` del proyecto?

El archivo de configuracion del proyecto (`opencode.json`) controla
**comportamiento** de opencode en ese proyecto (modelo por defecto,
instrucciones, permisos, modo de compartir, etc.) — **no** la ubicacion
de las sesiones. Si quieres que ambos equipos se comporten igual
(mismo modelo, mismas instrucciones), crea un `opencode.json` en la raiz
del proyecto con los campos que te interesen. Ejemplo minimo:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "share": "manual",
  "instructions": ["AGENTS.md"]
}
```

Esto NO sincroniza sesiones — eso lo hace el junction. Pero asegura que la
experiencia de opencode sea identica en los dos equipos.
