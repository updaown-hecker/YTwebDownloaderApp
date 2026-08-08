// content.js — injected into YouTube watch pages.
// Adds a "Download" button next to the existing action row (Like, Share, …).
(() => {
  'use strict';

  const BACKEND_URL = 'http://localhost:8000';

  const QUALITIES = [
    { value: 'best',   label: 'Best' },
    { value: '2160p',  label: '4K' },
    { value: '1080p',  label: '1080p' },
    { value: '720p',   label: '720p' },
    { value: '480p',   label: '480p' },
    { value: 'mp3',    label: 'MP3' },
  ];

  // ── Helpers ────────────────────────────────────────────────────────────

  function getVideoId() {
    return new URLSearchParams(location.search).get('v');
  }

  function getVideoUrl() {
    const id = getVideoId();
    return id ? `https://www.youtube.com/watch?v=${id}` : '';
  }

  // YouTube's top action bar changes class names frequently. Try the known
  // selectors and fall back to a broad match.
  function findActionBar() {
    // Modern layout (2024–2026)
    const selectors = [
      '#top-level-buttons-computed',           // most common
      '#actions-inner',                        // alternate
      'ytd-menu-renderer #top-level-buttons-computed',
      '#segmented-like-and-dislike-button-renderer', // near like bar
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    // Fallback: the div that contains the Like / Share / … buttons
    const like = document.querySelector('like-button');
    if (like) return like.closest('#top-level-buttons-computed') || like.parentElement?.parentElement || null;
    return null;
  }

  function createDownloadButton() {
    const btn = document.createElement('button');
    btn.id = 'yt-dl-download-btn';
    btn.className = 'yt-dl-btn';
    btn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
           stroke-linejoin="round" style="margin-right:6px;vertical-align:middle;">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>Download`;
    btn.title = 'Download this video via YT Downloader';
    btn.addEventListener('click', togglePicker);
    return btn;
  }

  function createPicker() {
    const picker = document.createElement('div');
    picker.id = 'yt-dl-picker';
    picker.className = 'yt-dl-picker';

    QUALITIES.forEach((q) => {
      const item = document.createElement('button');
      item.className = 'yt-dl-picker-item';
      item.textContent = q.label;
      item.title = `Download as ${q.label}`;
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        startDownload(q.value);
      });
      picker.appendChild(item);
    });

    // Close picker when clicking outside
    document.addEventListener('click', (e) => {
      if (!picker.contains(e.target as Node) && e.target !== picker) {
        picker.classList.add('yt-dl-hidden');
      }
    });

    return picker;
  }

  // ── Download logic ───────────────────────────────────────────────────────

  function startDownload(quality) {
    const url = getVideoUrl();
    if (!url) return;

    // Show loading state on button
    const btn = document.getElementById('yt-dl-download-btn') as HTMLElement | null;
    if (btn) {
      btn.style.opacity = '0.6';
      btn.style.pointerEvents = 'none';
    }

    const picker = document.getElementById('yt-dl-picker');
    if (picker) picker.classList.add('yt-dl-hidden');

    // Build the download URL and hand it to the extension background for
    // chrome.downloads.download which saves the file to the user's system.
    const downloadUrl = `${BACKEND_URL}/api/videos/download?url=${encodeURIComponent(url)}&quality=${encodeURIComponent(quality)}`;

    chrome.runtime.sendMessage(
      { type: 'download', url: downloadUrl },
      (resp) => {
        // Restore button regardless of outcome
        if (btn) {
          btn.style.opacity = '1';
          btn.style.pointerEvents = 'auto';
        }
        if (resp?.error) {
          console.error('YT Downloader:', resp.error);
        }
      }
    );
  }

  function togglePicker(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    const picker = document.getElementById('yt-dl-picker');
    if (picker) picker.classList.toggle('yt-dl-hidden');
  }

  // ── Injection ───────────────────────────────────────────────────────────

  function injectStyles() {
    if (document.getElementById('yt-dl-styles')) return;

    const style = document.createElement('style');
    style.id = 'yt-dl-styles';
    style.textContent = `
      /* Button — matches YouTube's rounded pill buttons */
      #yt-dl-download-btn.yt-dl-btn {
        display: inline-flex;
        align-items: center;
        background: transparent;
        border: none;
        color: var(--yt-spec-text-primary, #0f0f0f);
        font-size: 14px;
        font-weight: 500;
        font-family: Roboto, Arial, sans-serif;
        padding: 0 16px;
        height: 36px;
        border-radius: 18px;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.15s;
      }
      #yt-dl-download-btn.yt-dl-btn:hover {
        background: var(--yt-spec-badge-chip-background-hover, rgba(0,0,0,0.05));
      }

      /* Quality picker dropdown */
      #yt-dl-picker.yt-dl-picker {
        position: absolute;
        top: calc(100% + 6px);
        right: 0;
        z-index: 9999;
        min-width: 130px;
        background: var(--yt-spec-menu-background, #fff);
        border: 1px solid var(--yt-spec-menu-background-hover, rgba(0,0,0,0.1));
        border-radius: 12px;
        box-shadow: 0 4px 24px rgba(0,0,0,0.15);
        padding: 6px 0;
        overflow: hidden;
      }
      #yt-dl-picker.yt-dl-hidden {
        display: none;
      }
      #yt-dl-picker .yt-dl-picker-item {
        display: block;
        width: 100%;
        padding: 8px 16px;
        border: none;
        background: transparent;
        color: var(--yt-spec-text-primary, #0f0f0f);
        font-size: 13px;
        font-family: Roboto, Arial, sans-serif;
        text-align: left;
        cursor: pointer;
        transition: background-color 0.1s;
      }
      #yt-dl-picker .yt-dl-picker-item:hover {
        background: var(--yt-spec-menu-background-hover, rgba(0,0,0,0.05));
      }
    `;
    document.head.appendChild(style);
  }

  function injectButton() {
    // Don't duplicate
    if (document.getElementById('yt-dl-download-btn')) return;

    const bar = findActionBar();
    if (!bar) return false; // signal: try again later

    // Wrap the button in a relative container so the picker is positioned correctly
    const wrapper = document.createElement('div');
    wrapper.id = 'yt-dl-wrapper';
    wrapper.style.position = 'relative';
    wrapper.style.display = 'inline-flex';

    wrapper.appendChild(createDownloadButton());
    wrapper.appendChild(createPicker());
    bar.appendChild(wrapper);

    return true;
  }

  // ── Boot ────────────────────────────────────────────────────────────────

  // Only run on /watch pages.
  if (!location.pathname.startsWith('/watch')) return;

  injectStyles();

  // Try immediately; if YouTube hasn't built the DOM yet, retry on mutations.
  if (!injectButton()) {
    const observer = new MutationObserver(() => {
      if (injectButton()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    // Safety timeout — stop retrying after 15 s.
    setTimeout(() => observer.disconnect(), 15_000);
  }
})();
