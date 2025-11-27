const copyButton = document.getElementById('copy');
const openButton = document.getElementById('open');
const copyStatusEl = document.getElementById('copy-status');
const openStatusEl = document.getElementById('open-status');
const urlInput = document.getElementById('url-input');
const copyActiveButton = document.getElementById('copy-active');
const copyActiveStatusEl = document.getElementById('copy-active-status');

async function copyAllTabUrls() {
  copyStatusEl.textContent = 'コピー中…';
  try {
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const urls = tabs
      .map((tab) => tab.url)
      .filter(Boolean)
      .join('\n');

    if (!urls) {
      copyStatusEl.textContent = 'コピーするURLがありません';
      return;
    }

    await navigator.clipboard.writeText(urls);
    copyStatusEl.textContent = 'コピーしました';
  } catch (error) {
    console.error(error);
    copyStatusEl.textContent = 'コピーに失敗しました';
  }
}

async function copyActiveTab() {
  copyActiveStatusEl.textContent = 'コピー中…';
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) {
      copyActiveStatusEl.textContent = 'コピーできるタブがありません';
      return;
    }

    const title = tab.title?.trim() || '';
    const line = title ? `${title} - ${tab.url}` : tab.url;
    await navigator.clipboard.writeText(line);
    copyActiveStatusEl.textContent = 'コピーしました';
  } catch (error) {
    console.error(error);
    copyActiveStatusEl.textContent = 'コピーに失敗しました';
  }
}

function normalizeUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const allowed = ['http:', 'https:'];
    if (!allowed.includes(url.protocol)) return null;
    return url.href;
  } catch (_) {
    // スキーム無しの場合に https:// を補完して再トライ
    try {
      const url = new URL(`https://${trimmed}`);
      const allowed = ['http:', 'https:'];
      if (!allowed.includes(url.protocol)) return null;
      return url.href;
    } catch (_) {
      return null;
    }
  }
}

async function openPastedUrls() {
  openStatusEl.textContent = 'タブを開いています…';
  try {
    const lines = (urlInput.value || '').split(/\r?\n/);
    const urls = lines
      .map(normalizeUrl)
      .filter(Boolean);

    if (urls.length === 0) {
      openStatusEl.textContent = '開けるURLがありません';
      return;
    }

    await Promise.all(
      urls.map((url) => chrome.tabs.create({ url, active: false }))
    );

    openStatusEl.textContent = `${urls.length}件のタブを開きました`;
  } catch (error) {
    console.error(error);
    openStatusEl.textContent = 'タブを開くのに失敗しました';
  }
}

copyButton.addEventListener('click', copyAllTabUrls);
openButton.addEventListener('click', openPastedUrls);
copyActiveButton.addEventListener('click', copyActiveTab);
