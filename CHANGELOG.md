# Changelog

## 1.4.7

**Popups get the raw config, not button-card's pre-evaluated one.** A `fire-dom-event` tap_action makes button-card evaluate every `[[[ ]]]` template in its payload against the host card before it dispatches `ll-custom`, so a popup built from that detail rendered frozen strings: the reset chips could never flip to "Confirm?" and wear percentages stayed at their click-time values. The handler now takes the config from the source card, where the templates are still intact, and falls back to the event detail for sources that do not carry one.

## 1.4.6

**The release version now drives the resource URL.** The integration kept a second copy of the version for the cached `?v=` resource URL and it drifted out of sync: 1.4.5 shipped with the old URL, so browsers kept their cached copy and never received the live-update fix. The version is now read from the manifest, so every release re-keys the URL and clients re-fetch.

## 1.4.5

**Popups stay live on the cards that only accept state.** Cards with a write-only hass setter (button-card among them) never saw the live state object mutate, so a reset chip stayed on "Reset" and a wear percentage stayed frozen until the next refresh. The popup now hands those cards a fresh snapshot of states on each tick; they re-render exactly when one of the states they read was replaced, and stay quiet otherwise.

## 1.4.4

**Diagnostics gone.** The counter line used to localize the live-update break is removed now that the fix is verified, and test builds and normal builds share the same bundle again.

## 1.4.3

**Popups update live.** Cards inside an open popup now keep up with Home Assistant state changes. Some container cards only take state at creation and never forward it to their children, so chips and labels stayed frozen until the next refresh; the popup now feeds state to every card inside it on its own tick.

## 1.4.2

**Popups reflect state changes almost immediately.** The loop that pushes fresh Home Assistant state into an open popup now runs every 250 ms instead of every second, so cards inside the popup (a chip that flips to "Confirm?", a battery percentage) react right after the change instead of up to a second later. The resource version bumps with this release so clients re-fetch the module instead of keeping a cached copy.

## 1.4.1

**Sliders in popups keep working.** Dragging a slider or a switch inside a popup no longer pulls the popup down or interrupts the control. A swipe now has to be clearly downward to dismiss, and it never starts on a slider or a switch, so side-scrolling content keeps its own gestures too.

**An option to turn the swipe off.** `swipe_to_close: false` disables drag-to-dismiss entirely, for content whose gestures it still gets in the way of. The close button, tapping outside, Escape and the back gesture keep working.

**Full-screen popups clear the iOS status bar.** On a phone the popup fills the screen, and its header was rendering underneath the status bar with the close button under the battery icon. It now keeps clear of the status bar, the home indicator, and the notch in landscape.

## 1.4.0

**Templates in popup configs.** Values can now carry Jinja, rendered by Home Assistant when the popup opens. A popup can work out which entity to show rather than naming one directly, so a single configuration can serve many entities. Templates are resolved each time the popup opens, so re-opening it picks up the current state. They apply to the popup's own options and to entity fields inside `content` at any depth, including in custom cards, while each card's own templating is left untouched so a markdown card keeps updating the way it always has. The configuration docs cover the details.

**Turning templates off.** `render_templates: false` passes every value through exactly as written, for the rare card that renders its own templates in a field this card would otherwise resolve.

**Visible template errors.** A template that fails opens the popup with the error in place of the content, naming what broke, rather than showing an empty dialog.

## 1.3.0

**Sticky header.** `sticky_header: true` keeps the title and close button in place while the content scrolls. The popup sizes to its content, up to 80% of the screen height, and goes full screen on phones.

**Bottom sheet.** `presentation: sheet` anchors the popup to the bottom edge with rounded top corners and rises into place. `centered` remains the default.

**Close button on either side.** `close_position: left` mirrors the header, matching Home Assistant's own dialogs.

**Back button closes the popup.** On phones, the back button and the back gesture now close the popup instead of leaving the dashboard.

**Style the frame from your theme.** Every surface reads a CSS variable, so setting them once in your theme applies to every popup. Per-popup keys and raw `style` still take precedence. The configuration docs list them all.

**The popup is now a real dialog.** It renders in the browser's top layer, so themes and layouts that use transforms can no longer clip it, and keyboard focus stays inside it. It also waits for its content to load before appearing, so cards that fetch data no longer make it jump.

**Fixes.** The close button was nearly invisible on light themes and now follows your text color. The dialog background falls back to your theme's card color, so popups no longer render dark on a light dashboard.

## 1.2.2

**Correct icons and state inside popups.** Cards that show an entity's icon or a relative time (for example event entities, or any sensor with a timestamp) now render correctly inside a popup. Previously they could show a generic fallback icon with the state line missing. The popup now renders in the same place Home Assistant renders its own dialogs, so cards resolve their data exactly as they do on the dashboard.

## 1.2.1

**Slimmer install.** The card's documentation is no longer duplicated inside the component folder that HACS installs into your Home Assistant config; it remains on the repository root where the README links to it. The public repository now also runs the card's automated test suite on every pull request. No functional changes.

## 1.2.0

**Auto-close timer.** Popups can now dismiss themselves after a set time. Add `auto_close: 8` (seconds) to close the popup automatically; omit it (or use `0`) to keep the current click-to-close behavior. A very subtle progress bar drains across the top of the dialog as a countdown hint. To close silently instead, set `auto_close_progress: false`.

**Style the popup frame.** You can now style the popup's frame directly from the card config:

- `background`: dialog background color, transparency, or gradient
- `backdrop`: color and opacity of the dimmed area behind the dialog
- `backdrop_blur`: frosted-glass blur on the backdrop
- `border` and `border_radius`: dialog border and corner rounding
- `title_color`: header title color

For anything beyond these, a `style` key accepts raw CSS scoped to the popup, so it never leaks to other popups. Raw `style` always wins over the discrete keys, which override the defaults.

## 1.1.0

**Add and remove from the UI** — Popup Card now uses Home Assistant's config flow. Install from Settings > Devices & Services > Add Integration. The Lovelace resource is automatically cleaned up when you remove the integration, so uninstalls no longer leave a dangling `/popup_card/popup-card.js` 404 in the browser console.

**Automatic YAML migration** — Existing users with `popup_card:` in `configuration.yaml` are migrated automatically on first restart. Nothing breaks. The YAML line is no longer needed and can be removed at your convenience; a one-time deprecation warning in the logs will remind you.

**Documentation restructure** — The README is now scoped to what the card does and how to install it. Usage and configuration details moved to dedicated pages under `docs/`.

## 1.0.5

**CI** — Updated GitHub Actions to Node.js 24 (`actions/checkout@v6`).

## 1.0.4

Add MIT license.

## 1.0.3
- Add brand icon, issue tracker, IoT class, and validation workflows for HACS submission

## 1.0.2
- Add HACS and hassfest validation workflows

## 1.0.1
- Test release to verify CI/CD pipeline

## 1.0.0
- Initial release
- Render any HA Lovelace card in a popup overlay
- Mobile full-screen mode with swipe-down-to-close
- Close via backdrop click, X button, or Escape key
- Theme-compatible using HA CSS variables
- Works on desktop, tablets, and Companion App
