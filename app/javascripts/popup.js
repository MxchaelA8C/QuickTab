import popup from './modules/popup.js';
import browser from './modules/browser.js';

// Module scripts are deferred, so the document is already parsed here. Settings
// still have to be read out of chrome.storage before the template renders,
// because the enabledSetting helper reads them synchronously.
browser.storage.load().then(function() {
  popup.init();
});
