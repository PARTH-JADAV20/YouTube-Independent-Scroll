/**
 * YouTube Independent Scroll - Content Script
 * 
 * Logic:
 * 1. Inject CSS that makes #primary and #secondary scrollable independently.
 * 2. Handle YouTube's SPA navigation (yt-navigate-finish).
 * 3. Monitor fullscreen state to disable/enable scrolling logic.
 * 4. Use MutationObserver to ensure elements exist before applying specific styles if needed.
 */

(function() {
    let isEnabled = true;
    let styleElement = null;

    const CSS_ID = 'yt-independent-scroll-styles';

    // CSS to enable independent scrolling
    const styles = `
        /* When the extension is active and on a watch page */
        html.yt-indep-scroll, 
        html.yt-indep-scroll body, 
        html.yt-indep-scroll ytd-app {
            overflow: hidden !important;
            height: 100vh !important;
        }

        /* Main columns container */
        html.yt-indep-scroll #columns.style-scope.ytd-watch-flexy {
            display: flex !important;
            flex-direction: row !important;
            height: calc(100vh - var(--ytd-masthead-height, 56px)) !important;
            overflow: hidden !important;
            margin: 0 auto !important;
            max-width: 100% !important;
        }

        /* Left Panel (Player, Description, Comments) */
        html.yt-indep-scroll #primary.style-scope.ytd-watch-flexy {
            flex: 1 1 auto !important;
            height: 100% !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            padding-right: 0 !important;
            display: block !important;
        }

        /* Right Panel (Recommendations) */
        html.yt-indep-scroll #secondary.style-scope.ytd-watch-flexy {
            flex: 0 0 400px !important; /* Standard width for secondary */
            height: 100% !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            padding-left: 10px !important;
            margin-left: 0 !important;
        }

        /* Theater Mode Handling */
        /* In theater mode, the player is outside #columns. 
           We want the player to stay at the top and the columns below to be scrollable. */
        html.yt-indep-scroll ytd-watch-flexy[theater] #columns.style-scope.ytd-watch-flexy {
            height: calc(100vh - var(--ytd-masthead-height, 56px) - var(--ytd-watch-flexy-masthead-height, 0px)) !important;
            /* Note: YouTube dynamic variables might change, so we use a fallback */
        }

        /* If screen is too narrow, YouTube stacks them. We should respect that but keep them scrollable. */
        @media (max-width: 1000px) {
            html.yt-indep-scroll #columns.style-scope.ytd-watch-flexy {
                flex-direction: column !important;
            }
            html.yt-indep-scroll #secondary.style-scope.ytd-watch-flexy {
                flex: 1 1 auto !important;
                width: 100% !important;
            }
        }

        /* Fullscreen and Mini-player safety */
        html.yt-indep-scroll[fullscreen] ytd-app,
        html.yt-indep-scroll [miniplayer] ytd-app {
            overflow: visible !important;
        }


        /* Scrollbar styling */
        /* Hide scrollbar for video side (primary) */
        html.yt-indep-scroll #primary.style-scope.ytd-watch-flexy {
            scrollbar-width: none; /* Firefox */
            -ms-overflow-style: none; /* IE/Edge */
        }
        html.yt-indep-scroll #primary.style-scope.ytd-watch-flexy::-webkit-scrollbar {
            display: none; /* Chrome/Safari */
        }

        /* Keep scrollbar for recommendations side (secondary) but make it clean */
        #secondary::-webkit-scrollbar {
            width: 8px;
        }
        #secondary::-webkit-scrollbar-thumb {
            background: rgba(136, 136, 136, 0.5);
            border-radius: 4px;
        }
        #secondary::-webkit-scrollbar-thumb:hover {
            background: rgba(85, 85, 85, 0.8);
        }

    `;

    function injectStyles() {
        if (!styleElement) {
            styleElement = document.createElement('style');
            styleElement.id = CSS_ID;
            styleElement.textContent = styles;
            (document.head || document.documentElement).appendChild(styleElement);
        }
    }

    function removeStyles() {
        if (styleElement) {
            styleElement.remove();
            styleElement = null;
        }
        document.documentElement.classList.remove('yt-indep-scroll');
    }

    function updateState() {
        const isWatchPage = window.location.pathname.startsWith('/watch');
        const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
        const isMiniplayer = !!document.querySelector('ytd-watch-flexy[miniplayer]');

        if (isEnabled && isWatchPage && !isFullscreen && !isMiniplayer) {
            document.documentElement.classList.add('yt-indep-scroll');
            injectStyles();
        } else {
            document.documentElement.classList.remove('yt-indep-scroll');
        }
    }

    // Handle SPA navigation
    window.addEventListener('yt-navigate-finish', updateState);
    window.addEventListener('resize', updateState);

    // Monitor Fullscreen changes
    document.addEventListener('fullscreenchange', updateState);
    document.addEventListener('webkitfullscreenchange', updateState);

    // Initial check
    chrome.storage.local.get(['enabled'], (result) => {
        isEnabled = result.enabled !== false; // Default to true
        updateState();
    });

    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((message) => {
        if (message.action === 'toggle') {
            isEnabled = message.enabled;
            updateState();
        }
    });

    // MutationObserver to handle dynamically loaded elements or layout changes
    const observer = new MutationObserver((mutations) => {
        const isWatchPage = window.location.pathname.startsWith('/watch');
        if (isWatchPage) {
            updateState();
        }
    });

    observer.observe(document.body, { childList: true, subtree: false });

    // Cleanup on disconnect (if applicable)
    window.addEventListener('unload', () => {
        observer.disconnect();
    });

})();
