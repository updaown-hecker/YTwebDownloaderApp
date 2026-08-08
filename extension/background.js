// background.js — Manifest V3 service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('YT Downloader Extension Installed (v2).');
});

// Listen for download requests from the content script injected on YouTube.
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'download' && msg.url) {
    chrome.downloads.download(
      { url: msg.url, saveAs: false },
      (downloadId) => {
        if (chrome.runtime.lastError) {
          sendResponse({ error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ downloadId });
        }
      }
    );
    return true; // keep the message channel open for the async callback
  }
});
