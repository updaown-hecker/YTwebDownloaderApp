// Config: where the backend lives. Change here if you host it elsewhere.
const BACKEND_URL = 'http://localhost:8000';

document.addEventListener('DOMContentLoaded', async () => {
  const urlDisplay = document.getElementById('urlDisplay');
  const qualitySelect = document.getElementById('qualitySelect');
  const downloadBtn = document.getElementById('downloadBtn');
  const statusMessage = document.getElementById('statusMessage');

  let currentUrl = '';

  // Restore the last-used quality preference.
  const stored = await chrome.storage.local.get('ytQuality');
  if (stored.ytQuality) {
    qualitySelect.value = stored.ytQuality;
  }
  qualitySelect.addEventListener('change', () => {
    chrome.storage.local.set({ ytQuality: qualitySelect.value });
  });

  // Detect the active tab. Only YouTube watch pages are downloadable.
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tabs.length > 0) {
    const tabUrl = tabs[0].url;
    if (tabUrl && tabUrl.includes('youtube.com/watch')) {
      currentUrl = tabUrl;
      urlDisplay.textContent = currentUrl;
      urlDisplay.classList.add('active');
      downloadBtn.disabled = false;
    } else {
      urlDisplay.textContent = 'Open a YouTube video to download';
      urlDisplay.classList.remove('active');
      downloadBtn.disabled = true;
    }
  }

  function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.className = 'status ' + (isError ? 'error' : 'success');
    setTimeout(() => {
      if (statusMessage.textContent === message) {
        statusMessage.textContent = '';
        statusMessage.className = 'status';
      }
    }, 6000);
  }

  downloadBtn.addEventListener('click', async () => {
    if (!currentUrl) return;
    const quality = qualitySelect.value;

    downloadBtn.disabled = true;
    downloadBtn.textContent = 'Starting…';
    showStatus('Preparing your download…');

    try {
      // Kick off the download directly via the backend. This returns the file
      // stream; the browser saves it to the user's downloads folder.
      const downloadLink = `${BACKEND_URL}/api/videos/download?url=${encodeURIComponent(currentUrl)}&quality=${encodeURIComponent(quality)}`;

      // Use the downloads API so the file is saved (and we get progress/errors).
      await chrome.downloads.download({
        url: downloadLink,
        saveAs: false,
      });

      showStatus('Download started — check your downloads folder.');
    } catch (error) {
      showStatus(`Error: ${error.message}`, true);
    } finally {
      downloadBtn.disabled = false;
      downloadBtn.textContent = 'Download Video';
    }
  });
});
