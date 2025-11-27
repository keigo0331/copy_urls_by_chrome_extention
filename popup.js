const copyButton = document.getElementById('copy');
const statusEl = document.getElementById('status');

async function copyAllTabUrls() {
  statusEl.textContent = 'コピー中…';
  try {
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const urls = tabs
      .map((tab) => tab.url)
      .filter(Boolean)
      .join('\n');

    if (!urls) {
      statusEl.textContent = 'コピーするURLがありません';
      return;
    }

    await navigator.clipboard.writeText(urls);
    statusEl.textContent = 'コピーしました';
  } catch (error) {
    console.error(error);
    statusEl.textContent = 'コピーに失敗しました';
  }
}

copyButton.addEventListener('click', copyAllTabUrls);
