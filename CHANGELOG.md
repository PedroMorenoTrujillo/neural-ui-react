# Changelog

## 1.1.1 — 2026-12-29

- Formatted NumberInput fields keep Home and End available for caret navigation, hide the display value while editing with individual styles, and preserve decimal places when pasting grouped currency amounts. Enter checks the original step base for controlled values without a minimum.

## 1.1.0 — 2026-12-22

- Tooltip accepts non-interactive JSX through the existing `text` prop and exports `TooltipProps`. The hint follows the trigger on scroll and resize, flips at viewport edges and stays visible when the pointer moves onto it.

## 1.0.3 — 2026-12-21

- OrderList and PickList allow unselectable rows to move via arrows or drag handles. PickList includes them in move-all actions while keeping them out of selected-only transfers.
- Range sliders reserve 44 px for touch interaction and keep the visible thumb at 18 px.

## 1.0.2 — 2026-12-20

- Uploader and DataImporter now include the destination in the accessible names of drop zones and their file picker buttons. The visible instructions remain part of the name.
- Required InputTags fields now require a confirmed tag. A draft or whitespace alone can no longer pass form validation.

## 1.0.1 — 2026-12-20

- VirtualList keeps the requested scroll position when the browser replaces offscreen rows. This prevents a three-row jump after scrolling from the top in Chrome.

## 1.0.0 — 2026-12-16

First stable release of Neural UI for React 19. Install with `npm install @neural-ui/react`.

### Changes since beta.5

- PickList and OrderList display the full row while dragging, with a marker at the drop position. PickList transfer buttons have more space around the arrows.
- Kanban supports vertical reordering within a column. Pagination keeps numeric page sizes on one line. Timeline highlights stay within the target and Accordion panels have more space above their content.
- BottomSheet and the modal Sidebar slide in and out. Carousel, Gallery, ImageViewer and Compare animate changes and respect reduced motion.

## 1.0.0-beta.5 — 2026-12-16

### Fixed

- DateInput and DateTimeRangeInput open the picker on the first touch without focusing the text field. Tap the text again to type. The panel adjusts when the on-screen keyboard closes.
- OrderList and PickList show a moving preview and drop position on touch screens. Drag the handle or press and hold an item. PickList scrolls to reach a destination below the fold.
- Calendar keeps day numbers and event indicators centered in narrow month grids. TreeSelect keeps the active outline inside each row.
- DataView shows a visible spinner alongside the loading message in list, grid and table views.

## 1.0.0-beta.4 — 2026-12-16

### Fixed

- PickList now inserts items at the drop position when dragging between lists in either direction. Filtered lists preserve the order of hidden items, and dropping below the last match places the item immediately after it.

## 1.0.0-beta.3 — 2026-12-16

### Fixed

- OrderList and PickList place the drag handle at the start of each row. Labels use the remaining width, with move actions at the end in both reading directions.
- Drag handles have a larger target on touch screens and show when an item is locked. OrderList separates the search field from the list.

## 1.0.0-beta.2 — 2026-12-16

### Fixed

- Knob follows clockwise and counterclockwise drags around the dial. Dragging from the center still supports vertical adjustment.
- OrderList and PickList keep the item label full width when drag handles appear.
- InputTags and Password show focus around the complete field, with separate keyboard indicators for the remove and visibility buttons.
- CascadeSelect now uses one back action in the breadcrumb, with a directional arrow that follows the reading direction and an accessible name that identifies the parent level.
- Aligned the level heading and options, increased the panel padding and enlarged the touch targets.
- DateInput and both DateTimeRangeInput fields open on focus without interrupting text entry. The focus indicator surrounds the entire control, and closing the popup restores focus without reopening it.
- DateInput keeps month names on one line in narrow calendars.
- Date and time panels respect page scroll padding, show the clock beside the calendar when space permits and keep the selected time visible on small screens.

## 1.0.0-beta.1 — 2026-12-16

### Added

- Typed React components for forms and selection, data, actions, navigation, overlays, feedback and layout.
- Component entry points, TypeScript declarations, shared styles and individual stylesheets.
- Public CSS token manifest, named presets, an optional icon resolver and regional configuration.
- Table selection and pagination, virtualized trees, spreadsheet imports and PDF rendering.
- English and Spanish usage guides with TypeScript examples.

### Changed

- The React catalog now reports the package version, React export names and component entry points. The API inventory uses the React module path in `source`. Internal migration fields (`reactStatus`, `angular`, `angularVersion` and `angularCommit`) are excluded from both public manifests.

### Fixed

- Disabled navigation links retain their link semantics and accessible names when the navigation is collapsed.
