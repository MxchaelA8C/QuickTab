# AGENTS.md

Conventions and setup for anyone (human or automated) working in this repository.

## What this is

QuickTab is a **Google Chrome extension** for Zendesk Support agents. Its job: when a tab navigates to a Zendesk `/agent` link, detect any existing agent tab and route the link there instead of opening a new one.

It is a **Manifest V3** extension. The sources are native ES modules, so there is no bundler — only Sass and the Handlebars precompiler run at build time.

## Repository layout

```
app/                     Extension source (this is what ships)
  manifest.json          Extension manifest (MV3)
  popup.html             Popup UI markup
  welcome.html           First-run welcome page
  _locales/en/           i18n message catalog
  images/                Icons and assets
  stylesheets/           SCSS sources (compiled by dart-sass)
  templates/             Handlebars templates (popup, welcome)
  javascripts/
    tabWatcher.js        Service worker entry — imports the listeners
    popup.js             Popup entry
    welcome.js           Welcome page entry
    browser/             Thin wrappers over the chrome.* APIs
                         (extension, i18n, listeners, page_action, storage, tabs)
    modules/             App logic (browser, popup, templates, url_match, version)
scripts/build.mjs        Build + package script
build/                   Build output — load this in Chrome (git-ignored)
releases/                Packaged .zip builds (the existing one is pre-MV3)
```

## Setup

```bash
npm install
```

Only two dev dependencies: `sass` and `handlebars`.

## Build & common tasks

| Task | Command | What it does |
|------|---------|--------------|
| Build | `npm run build` | Compiles SCSS and templates, copies sources into `build/` |
| Watch | `npm run watch` | Rebuilds on change |
| Package | `npm run package` | Builds and writes a `.zip` into `releases/` |

There is no linter configured — JSHint went with the Grunt toolchain.

## Loading the extension for testing

1. `npm run build`
2. Open `chrome://extensions`, enable **Developer mode**.
3. **Load unpacked** → select `build/`. Note that `app/` will not load directly; it needs compiling first.
4. Rebuild and then reload the extension from that page after each change. Service worker changes only take effect after the reload.

Use the **service worker** link on the extension's card to get a console for the background logic, and right-click the toolbar icon → **Inspect popup** for the popup.

Manual smoke test: with the extension loaded, open a Zendesk Support agent tab, then trigger a second `/agent` link — it should focus/reuse the first tab rather than open a new one.

## Code conventions

- **Chrome API access:** go through the wrappers in `app/javascripts/browser/` rather than calling `chrome.*` directly from app logic — it keeps the surface mockable and centralizes API churn.
- **Service worker lifetime:** the worker is torn down between events, so it holds no state across them. Register every listener synchronously at the top level of `browser/listeners.js`, or Chrome will not deliver events to it.
- **Storage:** `localStorage` is unavailable to a service worker. Settings live in `chrome.storage.local` behind the synchronous cache in `browser/storage.js` — `await storage.load()` before any `get`, including at the start of each event handler. The cache exists because the `enabledSetting` Handlebars helper cannot await.
- **URL matching:** Zendesk agent-link detection lives in `app/javascripts/modules/url_match.js`. Changes to which URLs QuickTab acts on belong there.
- **User-facing strings:** add them to `app/_locales/en/messages.json` and reference via the i18n wrapper — do not hardcode.
- **Templates:** popup/welcome markup is Handlebars in `app/templates/`; don't hand-edit compiled output. Templates are precompiled because runtime compilation needs `new Function()`, which the MV3 CSP forbids.
- **Manifest:** keep `version` in `app/manifest.json` and `package.json` in sync.

## Known quirks

- `onBeforeNavigate` and `onCommitted` both call `didNavigate`, so the route message is posted twice per navigation. This predates the MV3 migration and is harmless, as the message is idempotent.
- MV3 has no page action, so the toolbar icon is always present and is greyed out on non-agent pages rather than hidden.
- Settings saved by the MV2 version lived in `localStorage` and are not migrated; defaults are reapplied instead.

## Pull requests

- Keep changes focused; one concern per PR.
- Ensure `npm run build` succeeds.
- Describe how you manually verified the behavior in Chrome.
- Note any manifest/permission changes explicitly, since those affect what users must re-approve.

## License

Apache License 2.0 — see [LICENSE](LICENSE). Contributions are made under the same license.
