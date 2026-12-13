# Referencias de las plantillas v2

Origen en neural-ui-workspace, v2.5.0 (f8ff29d), dentro de projects/ui-core/. Los archivos TypeScript pueden contener plantillas o estilos en línea. Las fichas de composición remiten también al componente de su familia. La tabla identifica fuentes para revisar, sin certificar igualdad de HTML, estilos o accesibilidad.

En React se mantienen los controles nativos y se expresan los estados mediante props. Los diálogos nativos gestionan el foco y el cierre. Los selectores de host y las rutas Sass se adaptan al paquete sin cargar Angular.

## Revisión de las 117 fichas

De los 85 componentes independientes, 72 tienen en las fuentes de React todas las clases internas base identificadas en la plantilla v2. En DashboardGrid y Splitter se omite el contenedor oculto `__projection-source` utilizado por Angular para redistribuir contenido. React renderiza los hijos en la celda o el panel correspondiente. No se duplica su contenido, sus identificadores ni su estado.

La revisión de clases busca nombres literales tipo `neu-componente__elemento` en el código del paquete. Excluye modificadores de estado, selectores usados solo desde TypeScript y estilos. Una coincidencia puede estar en un componente compartido. Esta comprobación no valida presencia en el DOM de cada variante, orden de nodos, medidas ni navegación con teclado.

En las 11 fichas sin clases internas comparables se revisó el marcado directamente.

| Componentes | Estructura revisada |
|---|---|
| AvatarGroup, ButtonGroup, Skeleton | Contenedor, contenido proyectado o elemento sin hijos y clases del host. |
| BarcodeScanner, QrCode | Vídeo, símbolo, selección de imágenes con Uploader, SVG y aviso de error. |
| DataImporter, FileManager | Select, Input y Table para la asignación y corrección de datos. Editor integrado, Uploader y DataView para las carpetas. |
| JsonEditor, SavedViews | Rutas, acciones, grupos de botones y edición de nombres. |
| PdfViewer | Cabecera, búsqueda, superficie de página y controles. React añade texto para accesibilidad. |
| SignaturePad | Superficie SVG con trazos, acciones y alternativa por teclado. El PNG se genera al exportar o notificar cambios. |

Las otras 32 fichas se reparten entre 18 familias, 5 composiciones y 9 utilidades. Se mantienen los estados de revisión en [coverage.json](coverage.json). En Sidebar y BottomSheet, el fondo y el panel se representan dentro de un diálogo nativo para gestionar modalidad y retorno de foco. La diferencia de envoltorio es intencionada.

## Fuentes

| Ficha React | Plantilla v2 o familia | Estilos v2 o familia | Estilos React |
|---|---|---|---|
| [accordion](../src/accordion.tsx) | accordion/neu-accordion.component.ts | accordion/neu-accordion.component.scss | [accordion.scss](../styles/accordion.scss) |
| [alert](../src/alert.tsx) | alert/neu-alert.component.ts | alert/neu-alert.component.scss | [alert.scss](../styles/alert.scss) |
| [autocomplete](../src/autocomplete.tsx) | autocomplete/neu-autocomplete.component.ts | autocomplete/neu-autocomplete.component.scss | [autocomplete.scss](../styles/autocomplete.scss) |
| [avatar](../src/avatar.tsx) | avatar/neu-avatar.component.ts | avatar/neu-avatar.component.scss | [avatar.scss](../styles/avatar.scss) |
| [avatar-group](../src/avatar-group.tsx) | avatar-group/neu-avatar-group.component.ts | avatar-group/neu-avatar-group.component.scss | [avatar-group.scss](../styles/avatar-group.scss) |
| [badge](../src/badge.tsx) | badge/neu-badge.component.ts | badge/neu-badge.component.scss | [badge.scss](../styles/badge.scss) |
| [barcode-scanner](../src/barcode-scanner.tsx) | barcode-scanner/neu-barcode-scanner.component.ts | barcode-scanner/neu-barcode-scanner.component.ts | [barcode-scanner.scss](../styles/barcode-scanner.scss) |
| [block-ui](../src/block-ui.tsx) | block-ui/neu-block-ui.component.ts | block-ui/neu-block-ui.component.scss | [block-ui.scss](../styles/block-ui.scss) |
| [bottom-sheet](../src/bottom-sheet.tsx) | bottom-sheet/neu-bottom-sheet.component.ts | bottom-sheet/neu-bottom-sheet.component.scss | [bottom-sheet.scss](../styles/bottom-sheet.scss) |
| [breadcrumb](../src/breadcrumb.tsx) | breadcrumb/neu-breadcrumb.component.ts | breadcrumb/neu-breadcrumb.component.scss | [breadcrumb.scss](../styles/breadcrumb.scss) |
| [button](../src/button.tsx) | button/neu-button.component.ts | button/neu-button.component.scss | [button.scss](../styles/button.scss) |
| [button-group](../src/button-group.tsx) | button-group/neu-button-group.component.ts | button-group/neu-button-group.component.scss | [button-group.scss](../styles/button-group.scss) |
| [calendar](../src/calendar.tsx) | calendar/neu-calendar.component.ts | calendar/neu-calendar.component.scss | [calendar.scss](../styles/calendar.scss) |
| [card](../src/card.tsx) | card/neu-card.component.ts | card/neu-card.component.scss | [card.scss](../styles/card.scss) |
| [carousel](../src/carousel.tsx) | carousel/neu-carousel.component.ts | carousel/neu-carousel.component.scss | [carousel.scss](../styles/carousel.scss) |
| [cascade-select](../src/cascade-select.tsx) | cascade-select/neu-cascade-select.component.ts | cascade-select/neu-cascade-select.component.scss | [cascade-select.scss](../styles/cascade-select.scss) |
| [checkbox](../src/checkbox.tsx) | checkbox/neu-checkbox.component.ts | checkbox/neu-checkbox.component.scss | [checkbox.scss](../styles/checkbox.scss) |
| [chip](../src/chip.tsx) | chip/neu-chip.component.ts | chip/neu-chip.component.scss | [chip.scss](../styles/chip.scss) |
| [code-block](../src/code-block.tsx) | code-block/neu-code-block.component.ts | code-block/neu-code-block.component.scss | [code-block.scss](../styles/code-block.scss) |
| [color-picker](../src/color-picker.tsx) | color-picker/neu-color-picker.component.ts | color-picker/neu-color-picker.component.scss | [color-picker.scss](../styles/color-picker.scss) |
| [command-palette](../src/command-palette.tsx) | command-palette/neu-command-palette.component.ts | command-palette/neu-command-palette.component.scss | [command-palette.scss](../styles/command-palette.scss) |
| [compare](../src/compare.tsx) | compare/neu-compare.component.ts | compare/neu-compare.component.scss | [compare.scss](../styles/compare.scss) |
| [compare-handle](../src/compare-handle.tsx) | compare/neu-compare.component.ts | compare/neu-compare.component.scss | [compare.scss](../styles/compare.scss) |
| [compare-indicator](../src/compare-indicator.tsx) | compare/neu-compare.component.ts | compare/neu-compare.component.scss | [compare.scss](../styles/compare.scss) |
| [compare-item](../src/compare-item.tsx) | compare/neu-compare.component.ts | compare/neu-compare.component.scss | [compare.scss](../styles/compare.scss) |
| [confirm-dialog](../src/confirm-dialog.tsx) | confirm-dialog/neu-confirm-dialog.component.ts | confirm-dialog/neu-confirm-dialog.component.scss | [confirm-dialog.scss](../styles/confirm-dialog.scss) |
| [confirm-popup](../src/confirm-popup.tsx) | confirm-popup/neu-confirm-popup.component.ts | confirm-popup/neu-confirm-popup.component.scss | [confirm-popup.scss](../styles/confirm-popup.scss) |
| [context-menu](../src/context-menu.tsx) | context-menu/neu-context-menu.component.ts | context-menu/neu-context-menu.component.scss | [context-menu.scss](../styles/context-menu.scss) |
| [dashboard-grid](../src/dashboard-grid.tsx) | dashboard-grid/neu-dashboard-grid.component.ts | dashboard-grid/neu-dashboard-grid.component.scss | [dashboard-grid.scss](../styles/dashboard-grid.scss) |
| [data-importer](../src/data-importer.tsx) | data-importer/neu-data-importer.component.ts | data-importer/neu-data-importer.component.ts | [data-importer.scss](../styles/data-importer.scss) |
| [data-view](../src/data-view.tsx) | data-view/neu-data-view.component.ts | data-view/neu-data-view.component.scss | [data-view.scss](../styles/data-view.scss) |
| [date-input](../src/date-input.tsx) | date-input/neu-date-input.component.ts | date-input/neu-date-input.component.scss | [date-input.scss](../styles/date-input.scss) |
| [date-time-range-input](../src/date-time-range-input.tsx) | date-input/neu-date-time-range-input.component.ts | date-input/neu-date-time-range-input.component.ts | [date-time-range-input.scss](../styles/date-time-range-input.scss) |
| [detail-item](../src/detail-item.tsx) | detail-list/neu-detail-list.component.ts | detail-list/neu-detail-list.component.ts | [detail-item.scss](../styles/detail-item.scss) |
| [detail-list](../src/detail-list.tsx) | detail-list/neu-detail-list.component.ts | detail-list/neu-detail-list.component.ts | [detail-list.scss](../styles/detail-list.scss) |
| [dialog](../src/dialog.tsx) | modal/neu-modal.component.ts | modal/neu-modal.component.scss | [dialog.scss](../styles/dialog.scss) |
| [divider](../src/divider.tsx) | divider/neu-divider.component.ts | divider/neu-divider.component.ts | [divider.scss](../styles/divider.scss) |
| [dock](../src/dock.tsx) | dock/neu-dock.component.ts | dock/neu-dock.component.scss | [dock.scss](../styles/dock.scss) |
| [empty-state](../src/empty-state.tsx) | empty-state/neu-empty-state.component.ts | empty-state/neu-empty-state.component.scss | [empty-state.scss](../styles/empty-state.scss) |
| [fieldset](../src/fieldset.tsx) | panel/neu-panel.component.ts | panel/neu-panel.component.scss | [panel.scss](../styles/panel.scss) |
| [file-manager](../src/file-manager.tsx) | file-manager/neu-file-manager.component.ts | file-manager/neu-file-manager.component.ts | [file-manager.scss](../styles/file-manager.scss) |
| [filter-bar](../src/filter-bar.tsx) | filter-bar/neu-filter-bar.component.ts | filter-bar/neu-filter-bar.component.scss | [filter-bar.scss](../styles/filter-bar.scss) |
| [filter-builder](../src/filter-builder.tsx) | filter-builder/neu-filter-builder.component.ts | filter-builder/neu-filter-builder.component.ts | [filter-builder.scss](../styles/filter-builder.scss) |
| [form-error-summary](../src/form-error-summary.tsx) | form-field/neu-form-error-summary.component.ts | form-field/neu-form-error-summary.component.ts | [form-error-summary.scss](../styles/form-error-summary.scss) |
| [form-field](../src/form-field.tsx) | form-field/neu-form-field.component.ts | form-field/neu-form-field.component.scss | [form-field.scss](../styles/form-field.scss) |
| [gallery](../src/gallery.tsx) | gallery/neu-gallery.component.ts | gallery/neu-gallery.component.scss | [gallery.scss](../styles/gallery.scss) |
| [image-cropper](../src/image-cropper.tsx) | image-cropper/neu-image-cropper.component.html | image-cropper/neu-image-cropper.component.css | [image-cropper.scss](../styles/image-cropper.scss) |
| [image-viewer](../src/image-viewer.tsx) | image-viewer/neu-image-viewer.component.ts | image-viewer/neu-image-viewer.component.scss | [image-viewer.scss](../styles/image-viewer.scss) |
| [inline-editor](../src/inline-editor.tsx) | inline-editor/neu-inline-editor.component.ts | inline-editor/neu-inline-editor.component.scss | [inline-editor.scss](../styles/inline-editor.scss) |
| [input](../src/input.tsx) | input/neu-input.component.ts | input/neu-input.component.scss | [input.scss](../styles/input.scss) |
| [input-group](../src/input-group.tsx) | form-field/neu-form-field.component.ts | form-field/neu-form-field.component.scss | [form-field.scss](../styles/form-field.scss) |
| [input-mask](../src/input-mask.tsx) | input-mask/neu-input-mask.component.ts | input-mask/neu-input-mask.component.scss | [input-mask.scss](../styles/input-mask.scss) |
| [input-otp](../src/input-otp.tsx) | input-otp/neu-input-otp.component.ts | input-otp/neu-input-otp.component.scss | [input-otp.scss](../styles/input-otp.scss) |
| [input-tags](../src/input-tags.tsx) | input-tags/neu-input-tags.component.ts | input-tags/neu-input-tags.component.scss | [input-tags.scss](../styles/input-tags.scss) |
| [json-editor](../src/json-editor.tsx) | json-editor/neu-json-editor.component.ts | json-editor/neu-json-editor.component.ts | [json-editor.scss](../styles/json-editor.scss) |
| [kanban](../src/kanban.tsx) | kanban/neu-kanban.component.ts | kanban/neu-kanban.component.scss | [kanban.scss](../styles/kanban.scss) |
| [knob](../src/knob.tsx) | knob/neu-knob.component.ts | knob/neu-knob.component.scss | [knob.scss](../styles/knob.scss) |
| [listbox](../src/listbox.tsx) | listbox/neu-listbox.component.ts | listbox/neu-listbox.component.scss | [listbox.scss](../styles/listbox.scss) |
| [mega-menu](../src/mega-menu.tsx) | mega-menu/neu-mega-menu.component.ts | mega-menu/neu-mega-menu.component.scss | [mega-menu.scss](../styles/mega-menu.scss) |
| [mention](../src/mention.tsx) | mention/neu-mention.component.html | mention/neu-mention.component.scss | [mention.scss](../styles/mention.scss) |
| [menubar](../src/menubar.tsx) | menu/neu-menu.component.ts | menu/neu-menu.component.scss | [menu.scss](../styles/menu.scss) |
| [menu-button](../src/menu-button.tsx) | menu/neu-menu.component.ts | menu/neu-menu.component.scss | [menu.scss](../styles/menu.scss) |
| [menu](../src/menu.tsx) | menu/neu-menu.component.ts | menu/neu-menu.component.scss | [menu.scss](../styles/menu.scss) |
| [meter-group](../src/meter-group.tsx) | meter-group/neu-meter-group.component.ts | meter-group/neu-meter-group.component.scss | [meter-group.scss](../styles/meter-group.scss) |
| [nav](../src/nav.tsx) | nav/neu-nav.component.ts | nav/neu-nav.component.scss | [nav.scss](../styles/nav.scss) |
| [notification-center](../src/notification-center.tsx) | notification-center/neu-notification-center.component.ts | notification-center/neu-notification-center.component.scss | [notification-center.scss](../styles/notification-center.scss) |
| [number-input](../src/number-input.tsx) | number-input/neu-number-input.component.ts | number-input/neu-number-input.component.scss | [number-input.scss](../styles/number-input.scss) |
| [order-list](../src/order-list.tsx) | pick-list/neu-pick-list.component.ts | pick-list/neu-pick-list.component.scss | [pick-list.scss](../styles/pick-list.scss) |
| [pagination](../src/pagination.tsx) | pagination/neu-pagination.component.ts | pagination/neu-pagination.component.scss | [pagination.scss](../styles/pagination.scss) |
| [panel](../src/panel.tsx) | panel/neu-panel.component.ts | panel/neu-panel.component.scss | [panel.scss](../styles/panel.scss) |
| [password](../src/password.tsx) | password/neu-password.component.ts | password/neu-password.component.scss | [password.scss](../styles/password.scss) |
| [pdf-viewer](../src/pdf-viewer.tsx) | pdf-viewer/neu-pdf-viewer.component.ts | pdf-viewer/neu-pdf-viewer.component.ts | [pdf-viewer.scss](../styles/pdf-viewer.scss) |
| [phone-input](../src/phone-input.tsx) | phone-input/neu-phone-input.component.ts | phone-input/neu-phone-input.component.scss | [phone-input.scss](../styles/phone-input.scss) |
| [pick-list](../src/pick-list.tsx) | pick-list/neu-pick-list.component.ts | pick-list/neu-pick-list.component.scss | [pick-list.scss](../styles/pick-list.scss) |
| [popover](../src/popover.tsx) | popover/neu-popover.component.ts | popover/neu-popover.component.scss | [popover.scss](../styles/popover.scss) |
| [progress-bar](../src/progress-bar.tsx) | progress-bar/neu-progress-bar.component.ts | progress-bar/neu-progress-bar.component.scss | [progress-bar.scss](../styles/progress-bar.scss) |
| [qr-code](../src/qr-code.tsx) | qr-code/neu-qr-code.component.ts | qr-code/neu-qr-code.component.ts | [qr-code.scss](../styles/qr-code.scss) |
| [radio](../src/radio.tsx) | radio/neu-radio.component.ts | radio/neu-radio.component.scss | [radio.scss](../styles/radio.scss) |
| [radio-group](../src/radio-group.tsx) | radio/neu-radio-group.component.ts | radio/neu-radio.component.scss | [radio.scss](../styles/radio.scss) |
| [rating](../src/rating.tsx) | rating/neu-rating.component.ts | rating/neu-rating.component.scss | [rating.scss](../styles/rating.scss) |
| [rich-text-editor](../src/rich-text-editor.tsx) | rich-text-editor/neu-rich-text-editor.component.ts | rich-text-editor/neu-rich-text-editor.component.scss | [rich-text-editor.scss](../styles/rich-text-editor.scss) |
| [saved-views](../src/saved-views.tsx) | saved-views/neu-saved-views.component.ts | saved-views/neu-saved-views.component.ts | [saved-views.scss](../styles/saved-views.scss) |
| [scheduler](../src/scheduler.tsx) | scheduler/neu-scheduler.component.html | scheduler/neu-scheduler.component.ts | [scheduler.scss](../styles/scheduler.scss) |
| [scroll-area](../src/scroll-area.tsx) | panel/neu-panel.component.ts | panel/neu-panel.component.scss | [panel.scss](../styles/panel.scss) |
| [scroll-top](../src/scroll-top.tsx) | scroll-top/neu-scroll-top.component.ts | scroll-top/neu-scroll-top.component.scss | [scroll-top.scss](../styles/scroll-top.scss) |
| [select](../src/select.tsx) | select/neu-select.component.ts | select/neu-select.component.scss | [select.scss](../styles/select.scss) |
| [sidebar](../src/sidebar.tsx) | sidebar/neu-sidebar.component.ts | sidebar/neu-sidebar.component.scss | [sidebar.scss](../styles/sidebar.scss) |
| [signature-pad](../src/signature-pad.tsx) | signature-pad/neu-signature-pad.component.ts | signature-pad/neu-signature-pad.component.ts | [signature-pad.scss](../styles/signature-pad.scss) |
| [skeleton](../src/skeleton.tsx) | skeleton/neu-skeleton.component.ts | skeleton/neu-skeleton.component.scss | [skeleton.scss](../styles/skeleton.scss) |
| [slider](../src/slider.tsx) | slider/neu-slider.component.ts | slider/neu-slider.component.scss | [slider.scss](../styles/slider.scss) |
| [speed-dial](../src/speed-dial.tsx) | speed-dial/neu-speed-dial.component.ts | speed-dial/neu-speed-dial.component.scss | [speed-dial.scss](../styles/speed-dial.scss) |
| [spinner](../src/spinner.tsx) | spinner/neu-spinner.component.ts | spinner/neu-spinner.component.scss | [spinner.scss](../styles/spinner.scss) |
| [split-button](../src/split-button.tsx) | split-button/neu-split-button.component.ts | split-button/neu-split-button.component.scss | [split-button.scss](../styles/split-button.scss) |
| [splitter](../src/splitter.tsx) | splitter/neu-splitter.component.ts | splitter/neu-splitter.component.scss | [splitter.scss](../styles/splitter.scss) |
| [stats-card](../src/stats-card.tsx) | stats-card/neu-stats-card.component.ts | stats-card/neu-stats-card.component.scss | [stats-card.scss](../styles/stats-card.scss) |
| [stepper](../src/stepper.tsx) | stepper/neu-stepper.component.ts | stepper/neu-stepper.component.scss | [stepper.scss](../styles/stepper.scss) |
| [switch](../src/switch.tsx) | switch/neu-switch.component.ts | switch/neu-switch.component.scss | [switch.scss](../styles/switch.scss) |
| [table](../src/table.tsx) | table/internal/renderer/neu-table-basic-renderer.component.html | table/internal/renderer/neu-table-basic-renderer.component.scss | [table.scss](../styles/table.scss) |
| [tab-panel](../src/tab-panel.tsx) | tabs/neu-tabs.component.ts | tabs/neu-tabs.component.scss | [tabs.scss](../styles/tabs.scss) |
| [tabs](../src/tabs.tsx) | tabs/neu-tabs.component.ts | tabs/neu-tabs.component.scss | [tabs.scss](../styles/tabs.scss) |
| [tag](../src/tag.tsx) | tag/neu-tag.component.ts | tag/neu-tag.component.scss | [tag.scss](../styles/tag.scss) |
| [terminal](../src/terminal.tsx) | terminal/neu-terminal.component.ts | terminal/neu-terminal.component.scss | [terminal.scss](../styles/terminal.scss) |
| [textarea](../src/textarea.tsx) | textarea/neu-textarea.component.ts | textarea/neu-textarea.component.scss | [textarea.scss](../styles/textarea.scss) |
| [tiered-menu](../src/tiered-menu.tsx) | menu-tiered/neu-tiered-menu.component.ts | menu/neu-menu.component.scss | [menu.scss](../styles/menu.scss) |
| [timeline](../src/timeline.tsx) | timeline/neu-timeline.component.ts | timeline/neu-timeline.component.scss | [timeline.scss](../styles/timeline.scss) |
| [timeline-grid](../src/timeline-grid.tsx) | timeline-grid/neu-timeline-grid.component.ts | timeline-grid/neu-timeline-grid.component.scss | [timeline-grid.scss](../styles/timeline-grid.scss) |
| [toast-container](../src/toast-container.tsx) | toast/neu-toast.component.ts | toast/neu-toast.component.scss | [toast.scss](../styles/toast.scss) |
| [toggle-button-group](../src/toggle-button-group.tsx) | toggle-button-group/neu-toggle-button-group.component.ts | toggle-button-group/neu-toggle-button-group.component.scss | [toggle-button-group.scss](../styles/toggle-button-group.scss) |
| [toolbar](../src/toolbar.tsx) | toolbar/neu-toolbar.component.ts | toolbar/neu-toolbar.component.scss | [toolbar.scss](../styles/toolbar.scss) |
| [tooltip](../src/tooltip.tsx) | tooltip/neu-tooltip.component.ts | tooltip/neu-tooltip.component.scss | [tooltip.scss](../styles/tooltip.scss) |
| [tour](../src/tour.tsx) | tour/neu-tour.component.ts | tour/neu-tour.component.ts | [tour.scss](../styles/tour.scss) |
| [tree](../src/tree.tsx) | tree/neu-tree.component.html | tree/neu-tree.component.scss | [tree.scss](../styles/tree.scss) |
| [tree-select](../src/tree-select.tsx) | tree-select/neu-tree-select.component.ts | tree-select/neu-tree-select.component.scss | [tree-select.scss](../styles/tree-select.scss) |
| [tree-table](../src/tree-table.tsx) | tree-table/internal/renderer/neu-tree-table-renderer.component.html | tree-table/internal/renderer/neu-tree-table-renderer.component.scss | [tree-table.scss](../styles/tree-table.scss) |
| [uploader](../src/uploader.tsx) | uploader/neu-uploader.component.ts | uploader/neu-uploader.component.scss | [uploader.scss](../styles/uploader.scss) |
| [virtual-list](../src/virtual-list.tsx) | virtual-list/neu-virtual-list.component.ts | virtual-list/neu-virtual-list.component.scss | [virtual-list.scss](../styles/virtual-list.scss) |
| [watermark](../src/watermark.tsx) | watermark/neu-watermark.component.ts | watermark/neu-watermark.component.ts | [watermark.scss](../styles/watermark.scss) |
