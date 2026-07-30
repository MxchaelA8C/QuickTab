import browser from './browser.js';

// Not currently imported anywhere. Kept working for whenever it is wired up:
// the version now comes from the manifest, since the old
// require('json!../../../package.json') was webpack 1 loader syntax.
var version = {

  CURRENT: chrome.runtime.getManifest().version,

  set: function() {
    return browser.storage.set('currentversion', this.CURRENT);
  },

  hasUpdated: function() {
    var storedVersion = browser.storage.get('currentversion');

    return this.CURRENT !== storedVersion;
  },

  // Must be awaited rather than run at import time: reading before storage is
  // hydrated would look like a missing version and drop the user's settings.
  check: async function() {
    await browser.storage.load();

    if (!browser.storage.get('currentversion')) {
      await this.panic();
    }
  },

  panic: async function() {
    await browser.storage.drop();

    return this.set();
  }

};

export default version;
