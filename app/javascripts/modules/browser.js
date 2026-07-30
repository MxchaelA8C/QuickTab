import urlMatch from './url_match.js';

import tabs from '../browser/tabs.js';
import pageAction from '../browser/page_action.js';
import i18n from '../browser/i18n.js';
import storage from '../browser/storage.js';
import extension from '../browser/extension.js';

var browser = {

  tabs:       tabs,
  pageAction: pageAction,
  i18n:       i18n,
  storage:    storage,
  extension:  extension,

  // Every entry point below awaits storage.load first: the service worker is
  // shut down between events, so the settings cache starts empty each time.
  addPageAction: async function(tabId) {
    await this.storage.load();

    var detectionMode = this.storage.get('urlDetection'),
        iconState     = (detectionMode !== 'noUrls') ? 'enabled' : 'disabled';

    await this.pageAction.show(tabId);
    await this.pageAction.setIcon(iconState);
  },

  didNavigate: async function(navDetails) {
    await this.storage.load();

    var tabDetails    = { id: navDetails.tabId, url: navDetails.url },
        detectionMode = this.storage.get('urlDetection'),
        zdUrlMatches  = urlMatch.extractMatches(navDetails.url, detectionMode);

    if ((detectionMode !== 'noUrls') && zdUrlMatches) {
      tabDetails.routeDetails = zdUrlMatches;
      await this.openRouteInZendesk(tabDetails);
    }
  },

  didInstall: async function(details) {
    await this.storage.load();

    // Defaults have to be in place before addPageAction reads urlDetection to
    // decide which icon to show.
    await this.storage.sanitize();

    // The MV3 action is visible on every tab by default; switch it off so the
    // per-tab enables below are what make it appear.
    await this.pageAction.disableByDefault();

    // Find any tabs where the agent interface is open
    var openTabs = await this.tabs.query('*://*.zendesk.com/agent/*');

    for (var i = 0, len = openTabs.length; i < len; i++) {
      await this.addPageAction(openTabs[i].id);
    }

    // Check if this was first time install
    if (details.reason === 'install') {
      await this.openWelcome();
    }
  },

  openRouteInZendesk: async function(tab) {
    var subdomain = tab.routeDetails.subdomain,
        route     = tab.routeDetails.path,
        openTabs  = await this.tabs.query('*://' + subdomain + '.zendesk.com/agent/*'),
        lotusTab  = null;

    for (var i = 0, len = openTabs.length; i < len; i++) {
      lotusTab = openTabs[i];

      if (lotusTab.id !== tab.id && lotusTab.url.match(urlMatch.LOTUS_ROUTE)) {
        await this.updateLotusRoute(lotusTab.id, route);
        await this.tabs.focus(lotusTab);
        await this.tabs.remove(tab.id);

        break;
      }
    }
  },

  updateLotusRoute: function(lotusTabId, route) {
    var message = { "target": "route", "memo": { "hash": route } };

    // Still posted as a JSON string, which is what the agent interface expects.
    return this.tabs.postMessage(lotusTabId, JSON.stringify(message));
  },

  openWelcome: function() {
    var welcomeUrl = this.extension.getUrl('welcome.html');

    return this.tabs.create(welcomeUrl);
  }

};

export default browser;
