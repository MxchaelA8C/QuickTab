import browser from './browser.js';

// Handlebars is loaded as a plain script before the modules run, and the
// templates are precompiled at build time -- runtime compilation would need
// new Function(), which the MV3 content security policy forbids.
var templates = {
  init: function() {
    this._registerHandlebarsHelpers();
  },

  render: function(template, context) {
    return Handlebars.templates[template](context);
  },

  show: function(template, context, element) {
    element.id        = template;
    element.innerHTML = this.render(template, context);
  },

  _registerHandlebarsHelpers: function() {
    // Partial loading
    Handlebars.partials = Handlebars.templates;

    // i18n Helper
    Handlebars.registerHelper('t', function(text) {
      return new Handlebars.SafeString(
        browser.i18n.getString(text) || "String not found: " + text
      );
    });

    // ifSettingEnabled Helper -- synchronous, so storage.load must already
    // have resolved before a template using it is rendered.
    Handlebars.registerHelper('enabledSetting', function(settingName, expectedSettingValue) {
      var settingEnabled = '',
          settingValue   = browser.storage.get(settingName);

      if (expectedSettingValue == settingValue) {
        settingEnabled = 'enabled';
      }

      return settingEnabled;
    });
  }
};

templates.init();

export default templates;
