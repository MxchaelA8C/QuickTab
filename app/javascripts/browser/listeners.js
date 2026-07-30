import browser from '../modules/browser.js';

// Listeners must be registered synchronously at the top level: the service
// worker is restarted for each event, and Chrome only delivers events to
// handlers that are attached during that initial evaluation.

// Adds page action to any /agent URLs
chrome.webNavigation.onDOMContentLoaded.addListener(function(details) {
  browser.addPageAction(details.tabId);
}, { url: [ { urlContains: 'zendesk.com/agent' } ] });

// Adds page action on initial installed or if the extension is reloaded
// or Chrome updates
chrome.runtime.onInstalled.addListener(function(details) {
  browser.didInstall(details);
});

// The global action state does not survive a browser restart, so reapply it.
chrome.runtime.onStartup.addListener(function() {
  browser.pageAction.disableByDefault();
});

// Listen for navigation events the moment they occur, for zendesk.com URLs
chrome.webNavigation.onBeforeNavigate.addListener(function(navDetails) {
  browser.didNavigate(navDetails);
}, { url: [ { hostSuffix: 'zendesk.com' } ] });

// Listen for navigation events that may not have been initiated by the user,
// e.g. safe redirects
chrome.webNavigation.onCommitted.addListener(function(navDetails) {
  browser.didNavigate(navDetails);
}, { url: [ { hostSuffix: 'zendesk.com' } ] });
