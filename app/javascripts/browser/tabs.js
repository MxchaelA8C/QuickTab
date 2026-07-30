var tabs = {
  remove: function(tabId) {
    return chrome.tabs.remove(tabId);
  },

  create: function(url) {
    return chrome.tabs.create({ url: url });
  },

  focus: function(tab) {
    var tabId    = tab.id,
        windowId = tab.windowId;

    return Promise.all([
      chrome.tabs.update(tabId, { active: true, highlighted: true }),
      chrome.windows.update(windowId, { focused: true })
    ]);
  },

  query: function(pattern) {
    return chrome.tabs.query({ url: pattern });
  },

  // Replaces tabs.executeScript, which is gone in MV3. scripting.executeScript
  // takes a function and serialisable arguments rather than a code string, so
  // the message is passed in as an argument instead of being interpolated into
  // source. Like the old injected code this runs in the isolated world, from
  // which window.postMessage still reaches listeners on the page itself.
  postMessage: function(tabId, message) {
    return chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: function(postedMessage) {
        window.postMessage(postedMessage, '*');
      },
      args: [message]
    });
  }
};

export default tabs;
