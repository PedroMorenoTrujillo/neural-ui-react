# Changelog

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
