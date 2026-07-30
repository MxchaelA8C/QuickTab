var extension = {
  getUrl: function(file) {
    return chrome.runtime.getURL(file);
  }
};

export default extension;
