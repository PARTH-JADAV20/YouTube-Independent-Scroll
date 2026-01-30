# YouTube Independent Scroll

A Chrome Extension (Manifest V3) that enables independent scrolling for the left and right panels on YouTube watch pages.

## The Problem
By default, YouTube's layout scrolls the entire page as a single unit. This leads to several user experience issues:
- **Losing the Video:** When you scroll down to read comments or a long description, the video player often scrolls out of view.
- **Lost Place in Recommendations:** If you are browsing recommended videos while a video is playing, scrolling the recommendations list moves the entire page, potentially hiding the video or comments you were interacting with.
- **Cluttered UX:** The global scrollbar can feel clunky when you only want to move one specific part of the interface.

## The Solution
This extension re-engineers the YouTube DOM to:
- **Independent Scrolling:** Make the Left Panel (video player, description, comments) and Right Panel (recommendations/shorts) scroll independently.
- **Static Player Experience:** Keep the layout organized so you can browse comments without losing access to the video sidebar, or vice versa.
- **Intelligent Disabling:** Automatically disables independent scrolling in Fullscreen or Mini-player modes to prevent breaking native YouTube features.
- **Theater Mode Support:** Properly handles YouTube's Theater Mode to maintain a consistent experience.

## Installation
1. Download or clone this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extension folder.
