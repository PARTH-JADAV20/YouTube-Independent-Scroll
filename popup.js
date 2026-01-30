document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('toggleScroll');

    // Load current state
    chrome.storage.local.get(['enabled'], (result) => {
        toggle.checked = result.enabled !== false;
    });

    // Handle toggle change
    toggle.addEventListener('change', () => {
        const isEnabled = toggle.checked;
        chrome.storage.local.set({ enabled: isEnabled });

        // Notify active tab
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'toggle',
                    enabled: isEnabled
                }).catch(err => {
                    // Ignore errors if the content script isn't loaded on the current tab
                    console.log('Content script not loaded on this page.');
                });
            }
        });
    });
});
