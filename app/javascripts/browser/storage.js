// localStorage is not available to an MV3 service worker, so settings live in
// chrome.storage.local. That API is async-only, but several callers need a
// synchronous read -- notably the `enabledSetting` Handlebars helper, which
// cannot await. Values are therefore mirrored into a local cache: call `load`
// once before reading, then `get` is safe to use synchronously.
var cache  = {};
var loaded = null;

// Keep the cache honest when another context writes. The popup and the service
// worker each hold their own copy, so without this a setting changed in the
// popup would leave a stale value behind in the worker.
chrome.storage.onChanged.addListener(function(changes, areaName) {
  if (areaName !== 'local') { return; }

  Object.keys(changes).forEach(function(key) {
    if ('newValue' in changes[key]) {
      cache[key] = changes[key].newValue;
    } else {
      delete cache[key];
    }
  });
});

var storage = {
  // Hydrates the cache. Resolves immediately once primed, so it is cheap to
  // await at the top of every event handler -- which is necessary, because a
  // service worker is torn down and restarted between events.
  load: function() {
    if (!loaded) {
      loaded = chrome.storage.local.get(null).then(function(items) {
        cache = items || {};
        return cache;
      });
    }

    return loaded;
  },

  get: function(key) {
    return Object.prototype.hasOwnProperty.call(cache, key) ? cache[key] : null;
  },

  set: function(key, value) {
    var item = {};

    if (value) {
      cache[key] = value;
      item[key]  = value;

      return chrome.storage.local.set(item);
    }

    delete cache[key];

    return chrome.storage.local.remove(key);
  },

  drop: function() {
    cache = {};

    return chrome.storage.local.clear();
  },

  sanitize: function() {
    if (!this.get('urlDetection')) {
      return this.set('urlDetection', 'allUrls');
    }

    return Promise.resolve();
  }
};

export default storage;
