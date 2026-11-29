// background.js - hanya membuka side panel saat ikon ekstensi diklik
const aktifkanPanel = () => {
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
};
chrome.runtime.onInstalled.addListener(aktifkanPanel);
aktifkanPanel();
