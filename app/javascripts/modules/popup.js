import templates from './templates.js';
import browser from './browser.js';

var popup = {

  init: function() {
    var disabledFor = browser.storage.get('disabledFor');

    templates.show('popup', { disabledDuration: disabledFor }, document.body);
    this.bindings();
  },

  bindings: function() {
    var self = this;

    document.querySelectorAll('#settings-url-types a').forEach(function(link) {
      link.addEventListener('click', function(event) {
        event.preventDefault();
        self.setUrlDetection(link.dataset.urlType);
      });
    });

    var welcomeLink = document.getElementById('settings-help-welcome');

    if (welcomeLink) {
      welcomeLink.addEventListener('click', function(event) {
        event.preventDefault();
        browser.openWelcome();
      });
    }
  },

  disable: function() {
    return browser.pageAction.setIcon('disabled');
  },

  enable: function() {
    return browser.pageAction.setIcon('enabled');
  },

  setUrlDetection: function(option) {
    var self = this;

    // Both the write and the icon update are async now, and closing the popup
    // tears down this context -- so wait for them before calling window.close.
    browser.storage.set('urlDetection', option).then(function() {
      switch (option) {
        case 'allUrls':
        case 'ticketUrls':
          return self.enable();
        case 'noUrls':
          return self.disable();
      }
    }).then(function() {
      self.closePopup();
    });
  },

  closePopup: function() {
    window.close();
  }
};

export default popup;
