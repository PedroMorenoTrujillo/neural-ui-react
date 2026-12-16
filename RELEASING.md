# Preparación de una versión de @neural-ui/react

Este documento es para mantenimiento. El README, el historial y la licencia acompañan al paquete. Las referencias de origen y el estado de cada migración se conservan en `docs/` dentro del repositorio.

## 1. Comprobar el candidato local

Usa Node 22 con el archivo de bloqueo. En una copia limpia de la librería ejecuta los siguientes comandos.

```sh
npm ci
npm run verify:release
```

El comando compila, ejecuta las pruebas, comprueba los datos generados del README y examina el resultado real de `npm pack` en una carpeta temporal. Valida los destinos de exportación, los imports por componente, el contenido de los manifiestos y los ejemplos TSX. Muestra el tamaño y el SHA-256 del archivo. Conserva el hash con el informe de la versión.

Si cambian las entradas públicas, revisa `scripts/configure.mjs` y el mapa `exports`. Usa `npm run docs:sync` para actualizar las dos tablas del README. Revisa las diferencias y vuelve a ejecutar `npm run verify:release`. No edites las tablas generadas a mano.

## 2. Validar en el showcase

Antes de publicar, instala el candidato de `npm pack` en una copia aislada de `neural-ui-react-showcase`. Comprueba allí la compilación y los recorridos de los componentes afectados. Conserva el SHA-256 del candidato y evita guardar archivos `.tgz` en Git.

El showcase usa la versión exacta publicada en npm. Después de la publicación, sustituye `<versión>` por el número publicado y ejecuta estos comandos desde el showcase.

```sh
npm install --save-exact @neural-ui/react@'<versión>'
npm run refresh
npm run test:consumers
npm test
```

- Comprueba que `package.json` y `package-lock.json` apuntan a la misma versión de npm. Contrasta el SHA-256 de `release.json` con el del candidato y verifica la integridad del registro en los consumidores.
- Revisa las instalaciones limpias de Vite y Next App Router con las versiones de React y React DOM de la matriz. Comprueba SSR, hidratación, acciones tras el montaje y tamaño de los imports.
- Comprueba las 117 fichas en los dos idiomas, los configuradores, los fragmentos copiados y las rutas directas. Verifica los modos claro y oscuro, el diseño móvil y el de escritorio.
- Comprueba las acciones de teclado, el retorno del foco, el nombre accesible y los anuncios con lector de pantalla. Documenta por separado los resultados automáticos y manuales. Revisa los casos inconclusos de axe.
- Conserva las diferencias visuales aceptadas y los motivos. Repite las comprobaciones afectadas si cambia el contenido del candidato.

## 3. Antes de distribuir

- El candidato público usa `publishConfig.tag` con el canal `beta`. Mientras la beta sea la distribución predeterminada, `latest` y `beta` deben apuntar a la misma versión publicada. Para cada publicación posterior, confirma el destino de ambas etiquetas antes de modificarlas. La CI de cada push o PR solo verifica el paquete.
- Confirma la versión y el canal de distribución con el responsable de la publicación. Traslada las notas de `Unreleased` a esa versión con la fecha efectiva.
- Confirma que los enlaces de documentación, repositorio e incidencias son accesibles al público destinatario. Añade los enlaces e insignias del registro cuando exista la ficha publicada.
- Revisa el rango de dependencias, la licencia, los avisos de terceros y los archivos incluidos. Confirma los permisos del ámbito `@neural-ui`, el registro y las credenciales fuera de los archivos del proyecto.
- Después de cualquier cambio de versión, visibilidad o metadatos, vuelve a generar el paquete y verifica el archivo exacto que se va a distribuir. Registra el hash, la revisión de Git y los resultados. Publicar, crear etiquetas remotas y desplegar el showcase requieren autorización independiente.

## 4. Publicar una beta desde GitHub Actions

Configura una sola vez el Trusted Publisher de npm para `@neural-ui/react`. Selecciona GitHub Actions, propietario `PedroMorenoTrujillo`, repositorio `neural-ui-react` y archivo `publish.yml`. Deja el entorno vacío. Habilita los permisos de publicación directa y de gestión de dist-tags. No guardes un token de npm en GitHub.

Con la revisión en la punta de `main`, el propietario puede preparar el paquete sin publicar. Usa el archivo del trabajo de GitHub para que diferencias de empaquetado entre plataformas no alteren la suma.

```sh
gh workflow run publish.yml --ref main -f version="$VERSION"
gh run download "$RUN_ID" -n react-package -D "$CANDIDATE_DIR"
```

Instala ese archivo en la copia aislada del showcase. Tras verificarlo, inicia la publicación con su SHA-256 y la misma revisión de `main`.

```sh
gh workflow run publish.yml --ref main -f version="$VERSION" -f sha256="$SHA256"
```

El primer trabajo recompila y contrasta el archivo. Solo el segundo recibe el permiso de identidad OIDC. Si la versión ya existe, solo se pueden actualizar sus etiquetas cuando coincida la integridad SHA-512. Antes de actualizar el showcase, confirma ambas etiquetas con `npm view @neural-ui/react dist-tags --prefer-online`. Si cambia el canal predeterminado, revisa el flujo antes de iniciar otra beta.
