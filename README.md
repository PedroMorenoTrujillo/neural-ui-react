# @neural-ui/react

[English](#installation) · [Español](#español) · [Components](#components) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)

**Neural UI for React** provides typed components for forms, tables, scheduling and document workflows. Import the controls you need and use CSS custom properties to match your product's design.

> Explore Neural UI → [ui.neuralui.org](https://ui.neuralui.org/)

[React documentation and examples](https://ui.neuralui.org/react/v1/en) · [Documentación y ejemplos de React](https://ui.neuralui.org/react/v1/es)

<p>
  <img src="https://img.shields.io/badge/React-19-087ea4?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-declarations-3178c6?logo=typescript" alt="TypeScript declarations" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license" /></a>
</p>

## Features

- Build forms with single and multiple selection, validation messages and error summaries.
- Present records with sortable tables, expandable rows, tree navigation and virtual lists.
- Work with calendars, date ranges, file imports, QR codes and PDF documents.
- Customize colors, spacing and typography with shared tokens or scoped presets.
- Supply translated labels and regional settings from your application's localization layer.

## Architecture

Each component has an ES module entry point and TypeScript declarations. Import `Button` from `@neural-ui/react/button` to limit the JavaScript dependency graph. Styles are separate from JavaScript. React and React DOM are peer dependencies shared with your application.

## Quality Snapshot

<!-- neural-ui-metrics:start -->
| Package | Version | React and React DOM | Catalog entries | Public CSS tokens |
| --- | --- | --- | ---: | ---: |
| @neural-ui/react | `1.0.0-beta.2` | `>=19.0.9 <20` | 117 | 270 |
<!-- neural-ui-metrics:end -->

The package exports `@neural-ui/react/catalog.json` for component discovery, `@neural-ui/react/coverage.json` for the API inventory and `@neural-ui/react/token-manifest.json` for public CSS properties. Use the exported TypeScript types for generic parameters, callback signatures and nested options.

## Installation

Install the beta with the `beta` tag. Use the same version of `react` and `react-dom`. See [peer dependencies](#peer-dependencies) for the supported range.

```sh
npm install @neural-ui/react@beta
```

## Setup

Import the stylesheet once in your application entry point, such as `src/main.tsx` in Vite or `app/layout.tsx` in Next.js.

```tsx
import '@neural-ui/react/styles.css'
```

For a page using only Button, you can load the tokens and the button stylesheet separately. When composing controls, include the styles of their child components as well.

```tsx
import '@neural-ui/react/styles/tokens.css'
import '@neural-ui/react/styles/button.css'
```

## Usage

The button opens a dialog. Both close actions update the same state. Keep the trigger mounted so focus can return to it.

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@neural-ui/react/button'
import { Dialog } from '@neural-ui/react/dialog'

export function OrderDetails() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>View order</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Order 1402"
        closeLabel="Close order details"
        footer={<Button onClick={() => setOpen(false)}>Done</Button>}
      >
        <p>Your order is ready for collection.</p>
      </Dialog>
    </>
  )
}
```

### Next.js App Router and server rendering

Use `'use client'` at the boundary of an interactive subtree that defines state, callbacks or browser interactions. A server layout can import the global CSS and render that subtree with serializable props. Client-only applications such as a Vite SPA can omit the directive.

For date and time controls, pass the same locale, time zone and initial instant to the server and client. Pass `now` as milliseconds since the Unix epoch. Use your translation library for visible strings, including accessible names and error messages.

```tsx
import type { ReactNode } from 'react'
import { NeuralProvider } from '@neural-ui/react/config'

export function RegionalSettings({
  children, now,
}: { children: ReactNode; now: number }) {
  return (
    <NeuralProvider locale="en-GB" timeZone="Europe/London" now={now}>
      {children}
    </NeuralProvider>
  )
}
```

## Forms and state ownership

For controls that expose `value` and `onValueChange`, update the value from the callback. Use `defaultValue` for an initial selection managed by the control. Keep the same mode for the lifetime of the control. Native input props such as `checked` and `onChange` follow React conventions.

```tsx
'use client'

import { useState } from 'react'
import { Select } from '@neural-ui/react/select'

const options = [
  { value: 'ready', label: 'Ready' },
  { value: 'sent', label: 'Sent' },
]

export function OrderFilter() {
  const [status, setStatus] = useState('ready')
  return (
    <Select
      label="Order status"
      options={options}
      value={status}
      onValueChange={setStatus}
    />
  )
}
```

For `multiple` selection, use an array of strings and handle the entire selection on each change. For native form submission, `NativeSelect` is available from the same entry point.

### Table query, selection and row composition

Use a stable key for each record. Selecting a row stores its key, so reordering records preserves the selection. A column's `cell` callback can return any React node.

```tsx
'use client'

import { useState } from 'react'
import { Table, type TableColumn, type TableKey } from '@neural-ui/react/table'

type Order = { id: string; customer: string }

const columns: TableColumn<Order>[] = [
  { id: 'id', header: 'Order', rowHeader: true, cell: row => row.id },
  {
    id: 'customer',
    header: 'Customer',
    cell: row => <strong>{row.customer}</strong>,
    compare: (a, b) => a.customer.localeCompare(b.customer),
  },
]

export function Orders({ rows }: { rows: Order[] }) {
  const [selected, setSelected] = useState<readonly TableKey[]>([])
  return (
    <Table
      caption="Orders"
      rows={rows}
      columns={columns}
      getRowId={row => row.id}
      selection={{
        mode: 'multiple',
        selected,
        onChange: setSelected,
        label: row => 'Select order ' + row.id,
        selectPageLabel: 'Select all orders on this page',
      }}
      slots={{ empty: 'No matching orders' }}
    />
  )
}
```

For remote pagination, supply `totalRows` and the current page of `rows`. Handle `onPageChange` using zero-based page numbers. Pass `page`, `pageSize` and `sort` from the same query state and update the query in `onSortChange`. Use `loading` while the request is in progress.

## Themes, icons and public types

### Theming

Load custom styles after the package CSS. Override tokens on a container to limit the change to its descendants.

```css
.order-form {
  --neu-radius: 12px;
  --neu-primary: #1d4ed8;
}
```

For named themes, render one `NeuPresetStyle` per preset. Set `data-neu-preset` and `data-theme` on the same element. Use `dir="rtl"` on the document or region for right-to-left layouts.

```tsx
import type { ReactNode } from 'react'
import { defineNeuPreset, NeuPresetStyle } from '@neural-ui/react/preset'

const orders = defineNeuPreset({
  name: 'orders',
  light: { '--neu-radius': '12px', '--neu-primary': '#1d4ed8' },
  dark: { '--neu-radius': '12px', '--neu-primary': '#93c5fd' },
})

export function OrderTheme({
  dark, children,
}: { dark: boolean; children: ReactNode }) {
  return (
    <>
      <NeuPresetStyle preset={orders} />
      <section data-neu-preset={orders.name} data-theme={dark ? 'dark' : 'light'}>
        {children}
      </section>
    </>
  )
}
```

Use `neuPresetCss` for generated stylesheets. `NeuPresetStyle` accepts a CSP `nonce`. Preset rules respect forced colors and the high-contrast theme.

### Density and high contrast

Set `data-neu-density` to `compact`, `comfortable` or `spacious` on a container to change the size and spacing of controls that consume density tokens. Use `data-neu-theme="high-contrast"` for high contrast.

### Icons and accessibility

Built-in controls include fallback icons. To integrate an external icon set, pass a resolver to `IconProvider`. Return `null` for keys the provider does not handle. Give icon-only buttons a text alternative and use visible labels for form fields.

```tsx
'use client'

import { Button } from '@neural-ui/react/button'
import { IconProvider, type IconResolver } from '@neural-ui/react/icons'

const resolveIcon: IconResolver = (key, size, { strokeWidth }) =>
  key === 'create' ? (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth={strokeWidth} />
    </svg>
  ) : null

export function CreateOrder({ onCreate }: { onCreate: () => void }) {
  return (
    <IconProvider value={resolveIcon}>
      <Button icon="create" onClick={onCreate}>Create order</Button>
    </IconProvider>
  )
}
```

## Components

<!-- neural-ui-components:start -->
85 standalone components, 18 family entries, 5 composition parts and 9 utilities.

| Category / Categoría | Exports / Exportaciones |
| --- | --- |
| Actions / Acciones | `Button`, `ButtonGroup`, `Dock`, `InlineEditor`, `SpeedDial`, `SplitButton`, `ToggleButtonGroup`, `Toolbar` |
| Forms and selection / Formularios y selección | `Autocomplete`, `BarcodeScanner`, `CascadeSelect`, `Checkbox`, `ColorPicker`, `DateInput`, `DateTimeRangeInput`, `FormErrorSummary`, `FormField`, `ImageCropper`, `Input`, `InputGroup`, `InputMask`, `InputOtp`, `InputTags`, `JsonEditor`, `Knob`, `Listbox`, `Mention`, `NumberInput`, `OrderList`, `Password`, `PhoneInput`, `PickList`, `Radio`, `RadioGroup`, `Rating`, `RichTextEditor`, `Select`, `SignaturePad`, `Slider`, `Switch`, `Textarea`, `TreeSelect`, `Uploader` |
| Data and hierarchy / Datos y jerarquía | `Calendar`, `DataImporter`, `DataView`, `FileManager`, `FilterBar`, `FilterBuilder`, `Kanban`, `Pagination`, `SavedViews`, `Scheduler`, `Table`, `TimelineGrid`, `Tree`, `TreeTable`, `VirtualList` |
| Navigation / Navegación | `Accordion`, `Breadcrumb`, `CommandPalette`, `MegaMenu`, `Menu`, `MenuButton`, `Menubar`, `Nav`, `ScrollTop`, `Stepper`, `TabPanel`, `Tabs`, `TieredMenu` |
| Overlays / Capas y diálogos | `BottomSheet`, `ConfirmDialog`, `ConfirmPopup`, `ContextMenu`, `Dialog`, `Popover`, `Sidebar`, `Tooltip`, `Tour` |
| Feedback and status / Estados y avisos | `Alert`, `Badge`, `BlockUI`, `Chip`, `EmptyState`, `MeterGroup`, `NotificationCenter`, `ProgressBar`, `Skeleton`, `Spinner`, `Tag`, `ToastContainer` |
| Layout and content / Diseño y contenido | `Avatar`, `AvatarGroup`, `Card`, `Carousel`, `CodeBlock`, `Compare`, `CompareHandle`, `CompareIndicator`, `CompareItem`, `DashboardGrid`, `DetailItem`, `DetailList`, `Divider`, `Fieldset`, `Gallery`, `ImageViewer`, `Panel`, `PdfViewer`, `QrCode`, `ScrollArea`, `Splitter`, `StatsCard`, `Terminal`, `Timeline`, `Watermark` |
<!-- neural-ui-components:end -->

Use `@neural-ui/react/catalog.json` to look up a component's `entrypoint` and named export. The `kind` field distinguishes standalone controls, members of a family, composition parts and utilities.

### Data and document workflows

- **Uploader** delivers files through `onFiles`. Use `files`, `maxBytes` and `progress` to control selection, file limits and progress. Your application handles the transfer.
- **DataImporter** accepts CSV text. With `columns` it also maps CSV, TSV and XLSX files, previews five rows and returns validated records on confirmation. The file limits are 5 MiB, 100 columns and 5,000 data rows. XLSX imports read the first worksheet.
- **SavedViews** accepts `views` and `onViewsChange` or an initial `defaultViews`. Your application handles storage and sharing through its own services.
- **PdfViewer** accepts a `Blob` or `Uint8Array` as `source`. Serve `pdfjs-dist/build/pdf.worker.min.mjs` from the application's origin and pass its URL as `workerSrc`. The worker must match the installed PDF.js version. Page numbers start at one. Searching scanned documents requires an OCR text layer.

## Peer dependencies

Install matching versions of React and React DOM from 19.0.9 inclusive to 20 exclusive (`>=19.0.9 <20`). The control ref APIs use React 19. Your application supplies both peers.

## Contributing

Use Node.js 22 with the repository lockfile. Run `npm ci`, add a regression test for behavior changes and run `npm run verify:release`. This checks the build, public entry points and README examples against the packed files. Run `npm run docs:sync` when the version, component catalog or token manifest changes.

## Español

Neural UI reúne componentes de React para formularios, tablas, calendarios y documentos. El [catálogo](#components) indica qué símbolos exporta cada categoría. Consulta `@neural-ui/react/catalog.json` para obtener la ruta de importación de cada componente y `@neural-ui/react/coverage.json` para consultar sus propiedades y variantes.

### Instalación y configuración

Instala la beta con la etiqueta `beta`. React y React DOM deben tener la misma versión, desde la 19.0.9 incluida hasta la 20 excluida (`>=19.0.9 <20`).

```sh
npm install @neural-ui/react@beta
```

Importa `@neural-ui/react/styles.css` una sola vez en la entrada de Vite o en el layout raíz de Next.js. Esta hoja incluye los tokens y los estilos de los componentes. Si prefieres cargar solo los estilos que necesitas, importa primero `@neural-ui/react/styles/tokens.css` y después las hojas de cada control y de sus componentes internos. Consulta las [dos formas de cargar los estilos](#setup).

### Primer componente y renderizado en servidor

El [ejemplo de pedido](#usage) muestra cómo abrir un diálogo y devolver el foco al botón que lo abrió. En Next.js App Router, añade `'use client'` en el archivo que inicia la parte interactiva del árbol. Puedes importar ese componente desde el servidor y pasarle datos serializables. En una aplicación cliente con Vite puedes omitir la directiva.

Usa [NeuralProvider](#nextjs-app-router-and-server-rendering) para compartir la configuración regional, la zona horaria y el instante inicial. Si renderizas en el servidor, conserva los mismos valores durante la hidratación. Pasa `now` en milisegundos desde el inicio de la época Unix. Tu aplicación elige la biblioteca de traducción y proporciona los textos visibles, los nombres accesibles y los mensajes de error.

### Formularios y tablas

En [Select](#forms-and-state-ownership), combina `value` y `onValueChange` para gestionar la selección desde tu aplicación. Usa `defaultValue` para que el componente gestione los cambios a partir de un valor inicial. Con `multiple`, el valor es una lista de cadenas. Para enviar el valor en un formulario nativo puedes usar `NativeSelect`.

En [Table](#table-query-selection-and-row-composition), define una clave estable con `getRowId` para conservar la selección al ordenar los registros. La función `cell` de cada columna acepta contenido React. Para paginar en el servidor, pasa la página actual en `rows` y el total de registros en `totalRows`. La primera página tiene índice cero. Actualiza la consulta con `onPageChange` y `onSortChange`.

### Temas, iconos y accesibilidad

Puedes sobrescribir las variables `--neu-*` en un contenedor o definir un [preset con variantes clara y oscura](#theming). Renderiza `NeuPresetStyle` una vez por preset y aplica `data-neu-preset` y `data-theme` al mismo elemento. El manifiesto `@neural-ui/react/token-manifest.json` indica el valor predeterminado y las hojas que consumen cada variable.

Para ajustar el espaciado, aplica `data-neu-density` al contenedor con un valor de `compact`, `comfortable` o `spacious`. Activa el alto contraste con `data-neu-theme="high-contrast"` y usa `dir="rtl"` para una interfaz de derecha a izquierda.

Los controles incluyen iconos internos. Para incorporar otra colección, proporciona una función a [IconProvider](#icons-and-accessibility) y devuelve `null` para las claves que deba resolver la librería. Asigna un nombre accesible a las acciones que solo muestran un icono. Comprueba también el orden del foco, el manejo por teclado y el contraste de tus colores.

### Datos y documentos

- **Uploader** entrega los archivos a `onFiles`. La aplicación gestiona la transferencia y comunica el progreso mediante `progress`.
- **DataImporter** admite texto CSV. Con `columns` puedes asignar y validar columnas de archivos CSV, TSV y XLSX. La vista previa muestra cinco filas. El límite por archivo es de 5 MiB, 100 columnas y 5000 filas de datos más la cabecera. En XLSX se lee la primera hoja.
- **SavedViews** admite `views` y `onViewsChange` o un estado inicial con `defaultViews`. Usa `onShare` para integrar el servicio que comparte las vistas.
- **PdfViewer** recibe un `Blob` o `Uint8Array` en `source`. Sirve `pdfjs-dist/build/pdf.worker.min.mjs` desde el mismo origen de la aplicación y pasa la URL en `workerSrc`. Utiliza la misma versión de PDF.js para el visor y el worker. Las páginas se numeran desde uno. La búsqueda en documentos escaneados requiere una capa de texto.

## License

[MIT](LICENSE) © Pedro Moreno Trujillo
