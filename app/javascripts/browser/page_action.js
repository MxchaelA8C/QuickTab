var pageAction = {
  // MV3 merged pageAction into a single toolbar action that is always present.
  // The action is disabled globally on install/startup, so enabling it per tab
  // reproduces the old page action behaviour of only lighting up on /agent URLs.
  show: function(tabId) {
    return chrome.action.enable(tabId);
  },

  setIcon: function(option) {
    var icon = '/images/icons/icon38-' + option + '.png';

    return chrome.tabs.query({ url: '*://*.zendesk.com/agent/*' }).then(function(openTabs) {
      return Promise.all(openTabs.map(function(tab) {
        return chrome.action.setIcon({ tabId: tab.id, path: icon });
      }));
    });
  },

  // Hides the action everywhere; per-tab `show` calls override it.
  disableByDefault: function() {
    return chrome.action.disable();
  }
};

export default pageAction;
