# AGENTS.md

Conventions and setup for anyone (human or automated) working in this repository.

## What this is

QuickTab is a **Google Chrome extension** for Zendesk Support agents. Its job: when a tab navigates to a Zendesk `/agent` link, detect any existing agent tab and route the link there instead of opening a new one.

It is currently a **Manifest V2** extension built with Grunt + Webpack. Migrating to **Manifest V3** is the primary in-flight effort — keep this in mind when touching background scripts, permissions, or the manifest.

## Repository layout

```
app/                     Extension source (this is what ships)
  manifest.json          Extension manifest (currently MV2)
  popup.html             Popup UI markup
  welcome.html           First-run welcome page
  _locales/en/           i18n message catalog
  images/                Icons and assets
  stylesheets/           SCSS sources (compiled by Grunt)
  templates/             Handlebars templates (popup, welcome)
  javascripts/
    tabWatcher.js        Background script — core tab-routing logic
    popup.js             Popup entry
    welcome.js           Welcome page entry
    browser/             Thin wrappers over the chrome.* APIs
                         (extension, i18n, listeners, page_action, storage, tabs)
    modules/             App logic (browser, popup, templates, url_match, version)
Gruntfile.js             Build + release task definitions
releases/                Packaged .zip builds for local install
```

## Setup

```bash
npm install
```

Node's Grunt toolchain here is old (Grunt 0.4.x, Webpack 1.x). Prefer running tasks through `npx grunt` rather than a global install.

## Build & common tasks

| Task | Command | What it does |
|------|---------|--------------|
| Build | `npx grunt build` | Lints, copies files, compiles SCSS/Handlebars, bundles with Webpack |
| Default | `npx grunt` | The default task pipeline |
| Watch | `npx grunt watch` | Rebuilds on change during development |
| Lint | `npx grunt jshint` | JSHint over the JS sources |
| Release | `npx grunt release:<type>` | Bumps version and produces a `.zip` in `releases/` |

## Loading the extension for testing

1. `npx grunt build`
2. Open `chrome://extensions`, enable **Developer mode**.
3. **Load unpacked** → select the built extension directory (contains `manifest.json`).
4. Reload the extension from that page after each rebuild to pick up changes.

Manual smoke test: with the extension loaded, open a Zendesk Support agent tab, then trigger a second `/agent` link — it should focus/reuse the first tab rather than open a new one.

## Code conventions

- **Linting:** JSHint governs JS style; config lives in [`.jshintrc`](.jshintrc), with [`.jshintignore`](.jshintignore) for exclusions. Run `npx grunt jshint` before committing and keep it clean.
- **Chrome API access:** go through the wrappers in `app/javascripts/browser/` rather than calling `chrome.*` directly from app logic — it keeps the surface mockable and centralizes the eventual MV3 changes.
- **URL matching:** Zendesk agent-link detection lives in `app/javascripts/modules/url_match.js`. Changes to which URLs QuickTab acts on belong there.
- **User-facing strings:** add them to `app/_locales/en/messages.json` and reference via the i18n wrapper — do not hardcode.
- **Templates:** popup/welcome markup is Handlebars in `app/templates/`; don't hand-edit compiled output.
- **Manifest:** keep `version` in `app/manifest.json` and `package.json` in sync (the release task handles this — don't bump by hand).

## Pull requests

- Keep changes focused; one concern per PR.
- Ensure `npx grunt build` succeeds and JSHint passes.
- Describe how you manually verified the behavior in Chrome.
- Note any manifest/permission changes explicitly, since those affect the MV3 migration and what users must re-approve.

## License

Apache License 2.0 — see [LICENSE](LICENSE). Contributions are made under the same license.
