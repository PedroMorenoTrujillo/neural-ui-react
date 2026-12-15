# Neural UI React

Vista previa privada de `@neural-ui/react` en TypeScript estricto. La referencia de diseño y accesibilidad es Neural UI v2.5.0, fijada en `f8ff29df23a9726d074839ef9b3fb6cf41d52593`. El catálogo bilingüe del showcase se fijó en `bd0f56b`. La integración con Neural Icons es opcional.

## Uso

Instala el archivo local con `npm install ./neural-ui-react-0.0.1-preview.0.tgz`. Carga `@neural-ui/react/styles.css` una vez en la entrada de la aplicación o en el layout raíz. Incluye los tokens SaaS. Para trabajar solo con los tokens existe `@neural-ui/react/styles/tokens.css`.

```tsx
'use client'
import { useState } from 'react'
import { Button } from '@neural-ui/react/button'
import { Dialog } from '@neural-ui/react/dialog'

export function Example() {
  const [open, setOpen] = useState(false)
  return <>
    <Button onClick={() => setOpen(true)}>Ver pedido</Button>
    <Dialog title="Pedido 1402" open={open} onOpenChange={setOpen} closeLabel="Cerrar">
      <p>El pedido está preparado.</p>
      <Button onClick={() => setOpen(false)}>Aceptar</Button>
    </Dialog>
  </>
}
```

Usa las rutas por componente para limitar el grafo de imports. Los componentes que gestionan estado o contexto llevan su propia directiva de cliente. Los manejadores se crean en el cliente. Para integrar iconos, proporciona una función `(name, size) => ReactNode` al contexto `IconProvider` de `@neural-ui/react/icons`. Devuelve `null` para delegar en los trazos internos. Da nombre accesible a las acciones que solo muestran iconos.

## Alcance de la vista previa

[La matriz](docs/coverage.json) relaciona cada ficha de origen con su símbolo React, props y variantes. Distingue 85 componentes, 18 entradas de familia, 5 composiciones y 9 utilidades. Las 117 tienen una implementación y un ejemplo. Button, Dialog y Table siguen marcados como pilotos, las otras 114 como revisión. Ninguna ficha se considera certificada.

La API React usa props nativas cuando es posible. Los controles que admiten `value`, `defaultValue` y `onValueChange` permiten elegir quién mantiene el estado. `Select` ofrece selección simple con teclado y `NativeSelect` conserva el formulario nativo. Para validación de formularios con el primero, controla el valor y proporciona el error desde tu aplicación. El lector de códigos carga su decodificador al leer una imagen. El modo básico de PDF usa el visor del navegador. La opción con un documento en memoria admite búsqueda, zoom y cambio de página. La tabla, los controles de fecha, los editores y las vistas de datos avanzadas aún requieren ampliar sus contratos.

## Archivos y vistas guardadas

`Uploader` entrega objetos File con `onFiles`. Acepta una lista controlada con `files`, formatos por extensión o tipo MIME y un tamaño máximo por archivo con `maxBytes`. El valor de `progress` lo calcula la aplicación. La librería no inicia subidas.

`DataImporter` acepta texto CSV o, al recibir `columns`, archivos CSV, TSV y XLSX. En este modo cada columna tiene clave, etiqueta y validación opcional. Se revisan las asignaciones, se muestra una muestra de cinco filas y la aplicación recibe el conjunto validado al confirmar. El límite es de 5 MiB, 100 columnas y 5000 filas más cabecera. La primera hoja XLSX se lee bajo demanda mediante `read-excel-file/browser`.

`SavedViews` admite `views` y `onViewsChange` o un estado inicial con `defaultViews`. Los nombres se comparan ignorando espacios exteriores y mayúsculas. La aplicación decide si conserva o comparte cada vista con `onShare`.

## Visor de documentos

Para presentar páginas del documento desde React, pasa `source` como Blob o Uint8Array y `workerSrc` con la dirección HTTP local al mismo origen del módulo `pdfjs-dist/build/pdf.worker.min.mjs` de la misma versión. El showcase usa la importación de recursos de Vite. Cualquier otro consumidor puede servir el archivo desde sus propios recursos estáticos. El módulo PDF.js se carga cuando se monta la vista de páginas.

El visor permite buscar texto, cambiar de página, ampliar entre el 50 % y el 250 % y descargar el original. `onPageChange` recibe un número de página desde 1 y `onLoadError` recibe el error de carga. El texto extraído se asocia a la región de la página. Los documentos escaneados sin capa de texto necesitan OCR previo. La impresión depende del navegador.

## Verificación

Con Node 22 ejecuta `npm ci`, `npm test` y `npm pack`. El paquete se mantiene privado. Los scripts de configuración y de inventario se regeneran con `node scripts/configure.mjs` y `npm run build`. Mantén sincronizados los tipos y los estados de [port-status.json](docs/port-status.json).

Las pruebas de consumo se ejecutan en el repositorio hermano neural-ui-react-showcase. Allí, `npm run refresh` instala el archivo generado y `npm test` comprueba el catálogo empaquetado. `npm run test:consumers` usa Vite y Next App Router en instalaciones limpias. React y React DOM deben tener la misma versión, desde la 19.0.9 en adelante dentro de la serie 19.x (`>=19.0.9 <20`). La matriz de prueba incluye las versiones 19.0.9, 19.1.10, 19.2.9 y 19.3.1. React 18.3 queda fuera de esta vista previa por los contratos de refs de React 19. Las pruebas de navegador y la comparación visual se documentan en el showcase. La evaluación manual con lectores de pantalla sigue pendiente.
