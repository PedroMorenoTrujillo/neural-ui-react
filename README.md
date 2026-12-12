# Neural UI React

Private engineering preview of the Neural UI Angular v2.5.0 catalog for React. No Angular runtime dependency.

- Source baseline: Angular Core v2.5.0 at f8ff29df23a9726d074839ef9b3fb6cf41d52593.
- 117 source catalog entries and the original public contract are recorded in docs/.
- Button, Dialog and Table are pilots, not full parity. Unimplemented entries have no placeholder exports and are explicitly pending.
- The four reusable global style inputs and Button selectors come from the tagged Angular source. Dialog and Table render native HTML with Neural tokens, and still need visual and behavioral parity.
- React 19 is the initial development target. The manifest range is private and provisional until the compatibility matrix is green; no React 18 support claim.
- Run npm ci, npm test and npm pack. Keep port-status.json honest. Do not publish this private package.

Next: inventory component-by-component equivalent contracts (Angular-specific bindings are not direct React APIs), finish the three pilots including accessibility, then forms, feedback, navigation, data, overlays and media. Expand the public exports only when the component is real and exercised by the separate showcase.
