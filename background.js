// Set default state on installation
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({ enabled: true });
});

// Optional: Handle tab updates to ensure content script state is synced
// (Though content.js handles its own initial state from storage)
