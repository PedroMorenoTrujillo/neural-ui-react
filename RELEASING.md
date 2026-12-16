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

Mantén la librería y `neural-ui-react-showcase` en carpetas hermanas. El showcase instala el archivo local empaquetado. Ejecuta los comandos de forma secuencial desde la raíz del showcase.

```sh
npm run refresh
npm run test:consumers
npm test
```

- Comprueba que el paquete instalado coincide con el candidato y que las pruebas usan su versión. Los consumidores, las comparativas y los informes leen el nombre del archivo de la dependencia local del showcase.
- Revisa las instalaciones limpias de Vite y Next App Router con las versiones de React y React DOM de la matriz. Comprueba SSR, hidratación, acciones tras el montaje y tamaño de los imports.
- Comprueba las 117 fichas en los dos idiomas, los configuradores, los fragmentos copiados y las rutas directas. Verifica los modos claro y oscuro, el diseño móvil y el de escritorio.
- Comprueba las acciones de teclado, el retorno del foco, el nombre accesible y los anuncios con lector de pantalla. Documenta por separado los resultados automáticos y manuales. Revisa los casos inconclusos de axe.
- Conserva las diferencias visuales aceptadas y los motivos. Repite las comprobaciones afectadas si cambia el contenido del candidato.

## 3. Antes de distribuir

- El candidato público usa `publishConfig.tag` con el canal `beta`. La primera beta, `1.0.0-beta.1`, es temporalmente la versión de `latest` y `beta`. Para cada publicación posterior, confirma el destino de ambas etiquetas antes de modificarlas. El flujo de CI solo verifica el paquete.
- Confirma la versión y el canal de distribución con el responsable de la publicación. Traslada las notas de `Unreleased` a esa versión con la fecha efectiva.
- Confirma que los enlaces de documentación, repositorio e incidencias son accesibles al público destinatario. Añade los enlaces e insignias del registro cuando exista la ficha publicada.
- Revisa el rango de dependencias, la licencia, los avisos de terceros y los archivos incluidos. Confirma los permisos del ámbito `@neural-ui`, el registro y las credenciales fuera de los archivos del proyecto.
- Después de cualquier cambio de versión, visibilidad o metadatos, vuelve a generar el paquete y verifica el archivo exacto que se va a distribuir. Registra el hash, la revisión de Git y los resultados. Publicar, crear etiquetas remotas y desplegar el showcase requieren autorización independiente.
