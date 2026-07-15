# QuickTab

**Well behaved browser tabs for Zendesk agents.**

QuickTab is a Chrome extension that keeps your Zendesk Support agent tabs under control. When a new browser tab tries to open a Zendesk Support `/agent` link, QuickTab checks whether you already have an agent tab open. If you do, it routes the link to that existing tab instead of spawning another one — so you end up with a single, tidy Zendesk agent tab rather than a wall of them.

QuickTab starts working the moment it's installed. No setup required.

## Fork notice

This is a maintained fork of the original [zendesklabs/QuickTab](https://github.com/zendesklabs/QuickTab), which was archived and is no longer maintained or supported by Zendesk. The upstream extension was also removed from the Chrome Web Store as Google tightened its Web Store restrictions.

I've forked the project to continue its development — modernizing the codebase, fixing bugs, and keeping it working with current versions of Chrome and Zendesk. Contributions, issues, and feedback are welcome.

The original work is licensed under the Apache License 2.0, and this fork continues under the same license. See [LICENSE](LICENSE).

## Permissions

QuickTab requests permission to read and change your data on `zendesk.com` sites. It needs this to watch tab navigation and redirect Zendesk agent links to your existing agent tab.

## Installing locally (unpacked)

Because the extension is not published on the Chrome Web Store, install it as an unpacked extension:

1. Grab a build from the [`releases/`](releases) directory (or build from source — see below), and unzip it if needed.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped extension folder (the one containing `manifest.json`).

## Building from source

QuickTab is built with [Grunt](https://gruntjs.com/).

```bash
npm install
npx grunt        # build
```

Build output and packaged releases are generated per the tasks defined in [`Gruntfile.js`](Gruntfile.js).

## Roadmap

This fork's near-term goals:

- Migrate from Manifest V2 to **Manifest V3** (required by current Chrome).
- Refresh the build toolchain and dependencies.
- Verify compatibility with the current Zendesk Support agent workspace.

## Contributing

See [AGENTS.md](AGENTS.md) for repository conventions and development setup.

## License

Apache License 2.0. See [LICENSE](LICENSE).
