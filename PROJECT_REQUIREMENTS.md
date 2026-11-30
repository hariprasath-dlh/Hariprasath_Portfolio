# Project requirements

## Project: Hariprasath LV — macOS & iOS Interactive Portfolio

Act as a senior frontend developer, UI/UX designer and creative web engineer. Build a premium, fully functional, Apple-inspired personal portfolio that recreates the experience of using macOS, iOS and iPadOS inside a web browser.

Reference portfolio:
https://sarthak-mac.vercel.app/

Use the reference to understand the operating-system-style experience, not to copy its personal content or wallpapers.

## 1. Strict Project Rules

- Work inside the existing `hari_portfolio` root directory.
- Inspect the complete directory structure before creating or modifying files.
- Read the existing `portfolio content` file and identify all supplied photographs, wallpapers, movie posters, series posters and resume PDF.
- Preserve all original assets and content.
- Never delete, overwrite or replace supplied assets unnecessarily.
- Do not generate fake personal information, project descriptions or placeholder portfolio content.
- Follow the approved design requirements without unnecessary deviations.
- Build the project phase by phase.
- Implement only Phase 01 in this task.
- Do not implement subsequent pages until explicitly instructed.

## 2. Technology Stack

Use the following technologies:

- React
- TypeScript
- Vite
- Tailwind CSS
- Motion / Framer Motion
- Zustand
- Lucide React for supporting interface symbols
- LocalStorage for future user preferences

Inspect any existing project configuration before installing dependencies. Avoid unnecessary packages and duplicate configurations.

Maintain a clean, modular, reusable and scalable project architecture.

## 3. Overall Portfolio Architecture

The final portfolio must provide three device-adaptive experiences:

- Desktop and laptop: macOS-inspired interface.
- Mobile: iOS-inspired iPhone interface.
- Tablet: iPadOS-inspired interface.

This must not look like a conventional portfolio website.

The final system will contain the following 13 applications:

**Portfolio applications:**

1. About Me, including Q&A
2. Skills
3. My Works
4. Experiences
5. My ToolKit
6. Resource Collection
7. My Music
8. Movies & Series Recommendations
9. Contact Me
10. Resume

**System applications:**

11. Settings
12. Finder / Files
13. Terminal

Do not include Case Studies anywhere.

The final design will support functional Light Mode and Dark Mode, Apple-style application icons, smooth application animations, responsive application windows, recent apps, interactive widgets and a macOS-style Dock.

These are architectural requirements for future phases. Do not build these applications during Phase 01.

## 4. Phase 01 — Project Foundation

Create a well-organized folder structure for future components, application modules, layouts, assets, hooks, utilities, state management, styles and content data.

Prepare reusable foundations for:

- Device detection
- Startup screen state
- Theme management
- Application registry
- Future window management
- Responsive layouts
- Global typography
- Animation configuration

Keep the architecture lightweight. Do not overengineer features that are not required yet.

## 5. Responsive Device Detection

Automatically identify the appropriate interface based on viewport dimensions and relevant device capabilities.

Recommended initial breakpoints:

- Mobile: below 768px
- Tablet: 768px to 1023px
- Desktop: 1024px and above

Handle portrait and landscape orientations appropriately. Avoid relying exclusively on browser user-agent detection.

The startup experience must automatically adapt to the visitor's device without requiring manual device selection.

## 6. Initial Loading Screen

When a visitor opens the portfolio URL, display a premium Apple-inspired startup screen.

Design requirements:

- Pure black full-screen background (#000000).
- Centered white Apple-style startup symbol.
- Large numerical loading percentage.
- Percentage must animate from 0% to 100%.
- Display the percentage symbol throughout the animation.
- Thin, minimal white progress bar below the percentage.
- Perfect horizontal and vertical alignment.
- Clean and minimal composition.
- No unnecessary text, gradients, particles or decorative effects.
- No conventional spinning loader.
- No external loading screen images.

The loading screen must feel like an operating system booting up.

Use actual critical asset-loading progress where measurable, with a smooth visual progression. Never display 100% before the required startup resources are ready.

Do not preload every movie poster or unnecessary future application asset during startup.

Target approximately 2–3 seconds under normal loading conditions without introducing unnecessary delays.

## 7. Device-Specific Welcome Screen

After loading reaches 100%, smoothly transition to a welcome screen.

Use the following exact welcome messages:

**Desktop:**

Welcome to Hariprasath Mac

**Mobile:**

Welcome to Hariprasath LV Phone

**Tablet:**

Welcome to Hariprasath iPad

Do not modify the spelling or capitalization.

Welcome screen design:

- Pure black background.
- Bold, tall white typography.
- Perfectly centered text.
- Responsive font sizing.
- Smooth fade-in with subtle upward movement.
- Brief, elegant presentation.
- Smooth fade-out transition.

Do not use typewriter effects, excessive bouncing, flashing or distracting animations.

## 8. Approved Wallpaper Assets

Identify the existing supplied wallpaper files using their actual filenames and visual content.

Preserve the following assignments:

- macOS lock screen: Green Mustang illustration, correctly oriented in landscape.
- macOS home screen: Orange anime boxing illustration with “EVERYTHING YOU DO COUNTS” text.
- iPhone lock screen: Personal photograph seated on a bench.
- iPhone home screen: Purple Spider-Man city illustration.

Do not replace, recolour or regenerate these wallpapers.

The actual lock screens and home screens will be implemented in subsequent phases.

## 9. Typography System

Use the following approved typography combination:

- Main titles: Barlow Condensed ExtraBold.
- Subheadings: Plus Jakarta Sans Bold.
- Body content: Plus Jakarta Sans Regular.
- Operating system interface: Apple-style native system font stack.
- Loading percentage: Space Grotesk Bold.

Ensure efficient font loading and appropriate fallback fonts.

Do not use Times New Roman or Arial as the primary portfolio typography.

Prepare theme-aware text colours so all future application content remains readable when switching between Light Mode and Dark Mode.

## 10. Startup Flow

Implement the following startup sequence:

Open Portfolio → Device Detection → Loading Screen (0–100%) → Device-Specific Welcome Screen → Ready for Lock Screen.

For Phase 01, stop at a clean temporary completion state after the welcome animation.

Keep the transition boundary ready for Phase 02, where the actual lock screens and unlocking interactions will be implemented.

Do not create a conventional landing page or hero section.

## 11. Animation & Performance

- Use smooth Apple-inspired motion.
- Target 60 FPS on capable devices.
- Prefer transform and opacity animations.
- Avoid unnecessary re-renders.
- Avoid heavy animation libraries beyond the selected stack.
- Prevent layout shifts and horizontal overflow.
- Support prefers-reduced-motion accessibility settings.
- Ensure animations do not freeze or lag on mobile devices.
- Avoid unnecessary animation replay during viewport resizing.

## 12. Responsive Quality

Test the startup experience at the following representative viewport widths:

- 320px
- 375px
- 390px
- 430px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px

Ensure the loading percentage, startup symbol, progress bar and welcome message remain properly aligned without clipping or overflow.

## 13. Project Requirement Documentation

Create a `PROJECT_REQUIREMENTS.md` file inside the project root.

Document the confirmed requirements from this prompt, approved asset assignments, typography, application names, device-specific architecture and phase-by-phase implementation rules.

Treat this document as a persistent project reference for subsequent Codex tasks.

Do not silently change confirmed requirements. Record future changes only when explicitly requested.

## 14. Testing & Completion

Before completing Phase 01:

- Verify the project starts successfully.
- Run the TypeScript checks.
- Run the production build.
- Test device detection.
- Test the loading percentage progression.
- Test all three welcome messages.
- Verify responsive alignment.
- Check browser console errors.
- Verify supplied assets have not been lost or overwritten.

At completion, provide:

- Implemented features.
- Created and modified files.
- Detected asset inventory.
- Missing assets, if any.
- Test and build results.
- Commands required to run the project locally.
- Any assumptions or technical limitations.

Do not claim successful testing unless tests were actually executed.

Stop after completing Phase 01 and wait for my approval before proceeding to Phase 02.

## Confirmed local assets

| Role | Supplied file | Presentation |
| --- | --- | --- |
| Browser favicon | H logo.png | Use the H artwork at 16, 32, 48 and 64 px in public/favicon.ico. |
| Mac lock screen | mac lock screen wallpaper.jpg | The Mustang artwork is stored sideways. Rotate it 90 degrees counterclockwise for landscape display in Phase 02. |
| Mac home screen | mac wallpaper.jpg | Orange boxing illustration with the motivational caption. |
| Phone lock screen | iphone lock screen wallpaper.jpeg | Personal photograph seated on a bench. |
| Phone home screen | iphone wallpaper.jpg | Purple Spider-Man city illustration. |
| Portrait | my blazzer photo.jpeg | Supplied formal portrait. |
| Portfolio copy | portfolio content.txt | Source for future applications. |
| Resume | resume.pdf | Supplied PDF. |

The movies and series folders each contain ten supplied WebP posters. The tablet wallpaper assignment is open for Phase 02. Keep all originals in place.

Phase 01 ends on a black screen with an accessible ready status. Compact touch devices stay in phone mode when rotated to landscape.

## Phase 02 — lock screens and unlocking

The startup sequence now advances through loading, welcome, locked, unlocking and unlocked. A refresh starts a new session. Resizing or rotating updates the presentation within the current stage. Theme preferences continue to use local storage.

| Experience | Lock screen | Unlock methods | Home wallpaper |
| --- | --- | --- | --- |
| Mac | Green Mustang, rotated 90° counterclockwise at display time. Local clock and date near the top centre, Wi-Fi and battery at upper right. | Click the bottom control, press Enter or swipe upward on a touchscreen. | Orange boxing artwork from `mac wallpaper.jpg`. |
| iPhone | Bench photo, Dynamic Island-inspired pill, status indicators, clock, date and bottom home indicator. | Swipe up, activate the bottom button or press Enter. | Purple Spider-Man artwork from `iphone wallpaper.jpg`. |
| iPad | Bench photo with tablet spacing, status indicators, clock, date and bottom home indicator. | Same as iPhone in either orientation. | Same Spider-Man artwork as iPhone. |

The desktop lock source is `mac lock screen wallpaper.jpg`. The mobile and tablet lock source is `iphone lock screen wallpaper.jpeg`. Its 1920 × 2560 WebP delivery copy reduces transfer size and preserves the photo's composition and colour. The supplied originals remain the asset sources.

An upward drag moves the handheld lock screen with the pointer. A sufficient distance or a quick deliberate flick completes the gesture. A short drag or interrupted touch settles back. The desktop lock screen fades out. The transition waits for the home image to decode. Reduced-motion preferences suppress the unlock animation.

The system-information hook reads visitor-local time, displays a 12-hour clock with AM/PM, updates at minute boundaries and resynchronizes when tab visibility changes. It subscribes to battery level changes when the browser provides the Battery Status API. Browsers without readings show an outline with an accessible unavailable label. The Wi-Fi symbol is decorative.

The unlocked Phase 02 boundary displays only the assigned wallpaper. Phase 03 covers the macOS home interface and Phase 04 covers the mobile and tablet home interfaces. Each requires separate approval.

## Phase 03 — macOS desktop

Unlocking a desktop reveals the menu bar, widgets, application grid and floating Dock over the original `mac wallpaper.jpg` boxing artwork. The image covers the viewport at its natural aspect ratio. The artwork is shared across light and dark appearances. Phone and tablet unlocks retain the wallpaper-only boundary.

The 30 px menu bar contains the system mark, Finder, File, Edit, View, Go, Window and Help. The right side shows Wi-Fi, battery, Control Center and local day, date and time. The menu labels and system symbols are visual elements for this phase. Battery readings depend on browser support.

The upper-left widgets are a circular analog clock and a monthly calendar. The clock uses locally synchronized hour, minute and second hands, resynchronizes on tab visibility changes and steps the hands under reduced motion. The Sunday-first calendar supports previous and next month, direct month selection, a four-digit year field (1000–9999), and Today. Enter or leaving the year field applies an edit. Today resumes following the current local month.

Provisional desktop positions start in columns on the right. Phase 05 allows individual icons to move freely across the workspace. The icon, name, colour palette and optional future component belong to the shared application registry. Both launcher surfaces use the same local SVG artwork on gradient tiles.

| Application | Icon artwork |
| --- | --- |
| About Me | Gold portrait badge |
| Skills | Blue code editor |
| My Works | Cyan folder |
| Experiences | Brown leather briefcase |
| My ToolKit | Metallic wrench |
| Resource Collection | Open book on orange |
| My Music | White note on pink-red |
| Movies & Series Recommendations | Purple clapperboard |
| Contact Me | Silver contact book with coloured index tabs |
| Resume | Red PDF document |
| Settings | Silver gear |
| Finder | Two-tone blue smiling face |
| Terminal | Dark terminal with a command prompt |

The Dock starts with Finder, About Me, My Works, Terminal, My Music and Settings, in that order. Buttons support pointer and keyboard activation. Activation selects the app and sends its registry ID through the shared opening handler for the future window manager.

The layout targets 1024 × 768, 1280 × 720, 1366 × 768, 1440 × 900, 1536 × 864, 1920 × 1080 and 2560 × 1440. The existing device breakpoints also apply when browser zoom changes the effective viewport. Menu, widgets and Dock support both themes. The reveal uses brief fades and a small Dock translation, subject to reduced-motion preferences.

Phase 04 covers iPhone and iPad home screens. Phase 05 covers Dock interactions and icon refinements, Phase 06 covers application windows, and Phase 07 covers menu and Control Center interactions.

## Phase 04 — iPhone and iPad home screens

Unlocking a phone or tablet now reveals its home screen over the existing purple Spider-Man image, `iphone wallpaper.jpg`. Both layouts display one square photo widget at the upper right of the app grid. It spans two columns and two rows and contains only the bench photograph. The widget reuses the lock screen's `bench-lock.webp` delivery copy of `iphone lock screen wallpaper.jpeg`. The original wallpaper and photograph are shared across light and dark appearances.

| Layout | Applications | Dock, left to right |
| --- | --- | --- |
| iPhone | Four columns with nine grid apps by default. The centered Dynamic Island sits between the local time and status indicators. | Files, Terminal, My Music, Settings |
| iPad | Five columns below 960 CSS pixels and six above or at that width, with seven grid apps by default. The tablet status bar shows local time and date. | Files, About Me, My Works, Terminal, My Music, Settings |

Each home screen exposes the thirteen registered applications exactly once. Files uses the existing Finder ID with blue folder artwork on a white tile. The handheld label “Movies & Series” fits narrow columns and its accessible button name retains “Movies & Series Recommendations”. Dock buttons are visually unlabelled and have accessible names. Both launchers share the desktop activation event and registry IDs.

The status bar uses the visitor's 12-hour clock and available battery readings. Wi-Fi and cellular icons are decorative. Phase 05 distributes icons across horizontal pages as available height decreases. The Dock, status bar and three-button navigation stay stationary. Safe-area padding accommodates browser-reported display insets. A coarse-pointer 1024 × 1366 viewport and its rotated counterpart use the tablet interface. Viewport and pointer capability determine the experience rather than a hardware model identifier.

The home-screen reveal respects reduced motion. Phase 05 adds Dock customization, icon refinements and the Recent Apps shell. Phase 06 supplies application content, windows and real previews.



## Phase 05 — layout editing and application lifecycle foundations

All three initial layouts are provisional. Visitors can edit, lock, unlock and reset each device layout independently. Locking applies in the current browser. A permanent change for new visitors requires explicit owner approval and a reviewed layout export. The development version offers **Layout options → Export JSON**.

### Icons and widgets

The shared application icon renderer loads original local vector illustrations from `src/assets/icons`. The thirteen application identities use fourteen master illustrations because Finder and Files share an ID. The set uses layered gold relief, brushed metal, shaded paper, leather, polished glass and machined gear artwork. The app-to-artwork assignments follow the Phase 03 table, with a white tile and blue folder for Files. These illustrations were authored for this project. They use no downloaded Apple assets or third-party application icon pack.

The Mac retains its circular analog clock and monthly calendar with glass borders and inset highlights. Phone and tablet retain a single photo-only bench widget in the upper-right two-by-two area on the first page. Approved wallpapers, startup animations and lock interactions continue to use the earlier phase implementations.

### Arrange applications and customize the Dock

- On Mac, drag an icon onto open workspace. Dotted guides are visual aids. The layout saves fractional coordinates. Display-time collision checks keep the menu bar, Dock and widgets clear as dimensions change.
- On a phone or tablet, hold an icon or choose **Layout options → Edit layout**. Drag icons into empty slots or exchange two grid positions. Pause at a side edge during a drag to turn the page. Editing exposes a blank trailing page for expansion. Done ends editing. The swipeable pages support arrow keys and page buttons.
- The options panel provides keyboard-accessible position controls. Desktop coordinates are percentages. Handheld page and space numbers start at one and count usable positions in reading order, skipping the photograph.
- Right-click an icon or select it in Layout options to pin or unpin it. Dragging into the Dock inserts an app at the drop position. Dragging a pinned icon into open workspace or an empty home cell removes it from the Dock. Use Earlier or Later for keyboard reordering.
- Pinned defaults follow Phases 03 and 04. The phone accepts four pins. Tablet capacity responds to viewport width. A full Dock explains how to make space. On Mac, pointer proximity enlarges nearby icons and hover shows the app name. Reduced motion and touch-only operation use fixed sizes.

### Recent apps and windows

Recent apps opens Mission Control on Mac and the App Switcher on handhelds. Alt+Shift+M toggles the overview. On a handheld, the square navigation button opens the switcher. The overview supports dismissal, focus and close actions. Actual previews must come from the window manager.

Launcher activation emits `portfolio:open-application`. Phase 06 registers successful opens through the Zustand store's `opened(device, id, preview?)` action and uses `focus`, `minimize` and `close` for window lifecycle changes. Registered windows, the active ID and minimized state are session-only. The overview starts empty. The Mac Dock displays up to three distinct unpinned recent apps in most-recent order behind a divider. A recent entry can be pinned or removed.

### Storage and scope

Version 1 of `hariprasath-layouts` saves each device's coordinates or page/slot assignments, ordered pins, recent metadata and lock preference. Storage validation filters unknown IDs, invalid coordinates and duplicate entries. Missing, corrupt and unsupported data falls back to provisional defaults. Reset layout affects the selected device. Theme preferences use the existing independent store. Temporary viewport changes project a usable layout without writing new defaults.

Phase 06 will implement real application windows, opening and closing animations, window controls and application content. No window or preview is created merely by selecting an unfinished application.

## Phase 06 — application windows

All thirteen launchers and the validated portfolio:open-application event open one session-local window per application ID. Zustand tracks bounds, maximization, minimization, active application and stacking order. Desktop title bars drag, edges and corners resize, and the traffic lights close, minimize and toggle workspace maximization. The scrollable content subtree stays mounted during minimization. Closing releases its state.

iPhone and compact tablet windows fill the available screen. Wider iPads support floating and maximized views. Home preserves open views and the square button opens the switcher. Mission Control and the App Switcher show previews derived from mounted content. Existing Dock preferences and recent usage persist independently of windows.

SafariWindow accepts children and uses the existing icon registry and theme. The referenced Safari_01 source was absent, so the implementation follows the supplied title-bar and surface specifications. Application-specific content is deferred. Reduced-motion settings suppress window transitions.

## Phase 06 targeted corrections

The Mac clock and calendar can be dragged independently by their surfaces. Calendar inputs and navigation buttons retain their own pointer interactions. Positions are normalized to the usable workspace and belong to the desktop layout preference. Lock Layout prevents moves, Unlock Layout enables them, Reset Layout restores the initial arrangement, and development JSON exports include both widget positions. Existing browser layouts gain the initial widget positions automatically.

Each Mac window also has visible title-bar buttons on the right for minimize, maximize/restore and close. They call the same lifecycle actions as the traffic lights. Open and minimized Dock apps have an independent close badge attached to the magnifying icon slot. Closing from the Dock removes the window and overview entry while preserving pin order and recent history.

## Phase 07 — menu bar and Control Center

The Mac menu bar shows the foreground application and falls back to Finder. Menu commands use the existing launcher, layout editor, appearance preferences, Mission Control and window manager. Unavailable edit commands are disabled. Menus support keyboard operation, Escape and outside dismissal.

The Mac Control Center floats below the menu bar. Phone and tablet visitors can tap or swipe down on the upper-right status indicators. The unlocked status bar remains accessible above application views. The handheld panel supports upward dismissal, an outside tap and a close button. Connectivity, Focus, mirroring and volume are simulated portfolio controls. Real time and available battery readings continue to use the shared system hook.

Appearance and portfolio brightness share the existing persisted preference store. At 100% brightness the interface is undimmed. At 0% the treatment retains 35% luminance for recovery, and the dimming layer passes pointer events through. Native dialogs receive an equivalent brightness treatment. Hardware brightness, connectivity and audio permissions are never requested. Phase 08 application content remains deferred.


## Phase 08 — About Me and handheld navigation

About Me uses a replaceable charcoal geometric banner, the supplied blazer portrait (my blazzer photo.jpeg, served as an optimized WebP), and the supplied seven social/contact destinations. The resume link opens the bundled PDF. The original introduction and seven complete question-and-answer pairs retain their order. Container width determines whether the profile details sit beside or beneath the portrait. Barlow Condensed headings and Plus Jakarta Sans body text use the existing light and dark surfaces.

Across unlocked phone and tablet views, the bottom square opens Recent Apps, the circle returns Home while preserving application state, and the triangle offers the foreground view a cancelable portfolio:back event before falling back to Home. A modal consumes Back first. No browser-history navigation is involved. The lock screen retains its swipe-up gesture.

Swipe down on the time/status region for the portfolio notification panel or on the right-hand indicators for Control Center. Tap alternatives are provided. Notifications shows an empty state and dismisses by upward swipe. Horizontal pages follow the pointer, and long-press editing retains independent saved layouts and cross-page placement.

## Phase 09 — Skills and system panels

Skills uses the six categories in the supplied portfolio content, local Devicon brand artwork and typographic marks for unbranded concepts. Its translucent window retains the shared window lifecycle and handheld navigation. Category selection updates the responsive icon grid.

Control Center groups connectivity, appearance, Focus, mirroring and levels in translucent modules. Desktop uses a menu-bar popover and horizontal sliders. Touch layouts support swipe or tap access and vertical level controls. The desktop date/time opens Notifications separately, with the existing notification gestures retained on handheld devices.

### Phase 09 final UI corrections

Desktop applications open in viewport-filling windows by default. Their content scrolls independently. The Dock overlays the workspace, hides while applications are running, and returns when the pointer reaches the screen bottom. Window controls retain minimize, close, maximize and restore actions. Exiting maximized mode restores the saved normal window bounds.

Skills defaults to All Skills. That view presents every supplied category as a titled section with compact centered technology icons and names. Individual categories filter the view. Brand artwork is served locally.

Recent Apps uses the running window manager state. Handhelds show a full-screen wallpaper-backed switcher with horizontally snapping previews, tap-to-restore and upward swipe-to-close. macOS uses Mission Control with adaptive previews and individual close controls. Both provide Close All Apps. Empty-background click and Escape dismiss Mission Control. The standard handheld navigation remains outside the switcher.

## Phase 10 — My Works

The My Works application uses the original “MY WORKS — Where Ideas Meet Reality” heading and complete supplied introduction. Its horizontal filters use the supplied portfolio category assignments. All 15 projects retain their original sequence, descriptions, technologies, repository URLs, and thumbnail specifications. AgentGuard is assigned to Cybersecurity according to the overview list. Project timelines marked unverified are omitted.

The gallery uses four independently stacked columns on desktop and tablet and two on mobile. Project cards are full semantic links to their exact GitHub repositories in new tabs. Thumbnail colors, lightweight stationary patterns, Lucide symbols, stable project-specific aspect ratios, and 6px symbol hover motion follow the supplied project records. The application background follows the global light and dark themes.

## Phase 11 — Experiences and recent app previews

Experiences is a separate application with the supplied Data Science Intern entry at Zgrow Solutions Pvt. Ltd., its Chennai location, full supplied description, three domain labels, and eight areas of exposure. No dates or performance metrics are added. No company logo was supplied, so the company mark is explicitly a temporary text placeholder. Activities & Achievements remains a separate launcher/application.

Handheld recent app previews use a shared portrait 9:19 frame with proportionally scaled mounted content. Desktop Mission Control previews use fitted landscape frames and an asymmetric repeating arrangement. Preview clones are inert and preserve the rendered content and scroll position of their source window. Reduced motion preferences remain supported.

## Phase 12 — Activities

Activities is a standalone application with a custom orange journal icon and remains separate from Experiences and Activities & Achievements. The app registry includes Activities for the desktop, phone, tablet, Dock, layout editing, running windows and Recent Apps. It is appended to the application registry so existing saved app positions remain mapped to their prior IDs. The desktop Terminal menu includes the command `open activities`.

The Activity Journal groups the four supplied activities under 2024, 2025 and 2026. It preserves the source titles, years and complete descriptions, with distinct conceptual white-on-color symbols and responsive desktop/mobile layouts. Reduced-motion preferences disable entry animation.

## Phase 13 — My ToolKit

My ToolKit presents the original “MY TOOLKIT — Tools I've Worked With” heading, complete introduction, and all 11 supplied tool entries in order. Descriptions and website destinations remain sourced from the portfolio content. The combined Lovable AI & Bolt AI row points to the supplied Lovable URL. Its original app icon remains unchanged.

Tool entries are data-driven and use authentic brand marks from Simple Icons or the tools' official website icons, bundled locally. Rows are accessible secure external links. Desktop and tablet use aligned two-section rows. Mobile places logos, titles, descriptions, and the external link indicator in a compact stacked row. Light and dark surfaces follow the global theme and reduced-motion preferences.

## Phase 14 — Resource Collection and Toolkit logo refinement

Resource Collection is registered as its own app and uses the supplied heading, introduction, and seven resource entries in order. Each data-driven bookshelf card includes a brand-colored cover, a bundled authentic logo, the complete description, and a secure link to the supplied website. Cards use three columns on desktop/tablet and two on mobile, with reduced-motion-aware Book Lift interaction.

Toolkit logo surfaces now remain white in both themes so monochrome marks retain contrast on the pure black application surface. Existing color artwork is preserved. The Lovable AI & Bolt AI logos remain in that order with a visible 10px gap at desktop and mobile widths.

## Phase 15 — My Music

My Music keeps the existing `music` application ID and uses a custom Spotify-style native app icon. The application contains the supplied “MY MUSIC” title, intro, original Spotify playlist embed, a direct Spotify link, and ten supplied artist portraits in their specified order. The playlist loads lazily without an autoplay query parameter. Spotify playback remains under its own player controls.

Artist portraits use local image assets in circular crops. Source files in `music-directors` had JPEG-encoded data despite `.webp` extensions, so local WebP derivatives are stored under `src/assets/music-directors` and imported by the app. The desktop, tablet and phone layouts use five, four and two artist columns, respectively. Sound Pulse and avatar hover effects respect reduced-motion settings. The Terminal menu includes `open music`.

## Phase 16 — Movies & Series Recommendations

The Movies & Series Recommendations app uses the existing app ID and purple clapperboard/play icon. It opens on Movies and offers a two-option segmented control for the supplied Movies and Series sets. All 20 posters appear in their specified order with title alt text and consistent 2:3 aspect ratio. The interface displays only the collection heading, introduction, control and poster art.

Desktop displays five posters per row, tablet four and mobile two. Poster images use only the supplied local artwork. Original files in both folders contained JPEG data despite `.webp` extensions, so unchanged source posters are retained and valid local WebP derivatives are imported from `src/assets/cinema`. Desktop hover applies a poster-color spotlight and neighboring dim. Mobile uses tap feedback. Reduced-motion settings disable animation. The Terminal menu includes `open movies`.

## Phase 17 — Contact Me

Contact Me uses the existing `contact` application ID and is registered with the shared window, Dock, launcher, Recent Apps, Finder, Settings and terminal application registry. The Terminal menu supports `open contact`. Its custom icon depicts a silver contact book with colored index tabs in an Apple-style rounded square.

The Digital Identity screen displays “LET'S CONNECT”, the supplied introduction, existing blazer portrait, HARIPRASATH LV, Software Developer, and the existing Coimbatore location. Contact details and four verified personal social URLs are centralized in `src/data/profile.ts` and shared with About Me. Email Me and Call Me use `mailto:` and `tel:` links, with separate clipboard copy buttons and temporary Copied feedback. GitHub, LinkedIn, GitLab and Stack Overflow appear as accessible, secure external profile links with official-color marks. My Resume opens the bundled PDF through the shared Resume redirect handler.

The profile uses a horizontal desktop/tablet identity row and centered compact mobile layout. The application background is pure white in Light Mode and pure black in Dark Mode. Social rows use thin separators, brand-tinted hover feedback and moving external-link indicators. Two one-time portrait pulse rings play when the app mounts; reduced-motion preferences disable them and row transitions. Layouts remain vertically scrollable without horizontal overflow.

## Phase 18 — Resume

Resume keeps its existing application ID and red PDF document icon. `resume.pdf` remains the supplied source asset at the project root and is imported by the shared `src/utils/resume.ts` redirect handler so Vite resolves the correct development and production URL. Activating Resume from desktop, tablet, mobile, Dock, Finder/Files, About Me, Contact Me, or Terminal opens that PDF in a new browser tab for native viewing, zooming, printing and downloading. The shared application launcher intercepts Resume before selecting an app or dispatching the window-open event, so Resume creates no application window, running indicator or Recent Apps entry. The handler preserves the current portfolio page and state. Terminal supports `open resume`.

## Phase 19 — Settings

Settings is a registered application using the existing Settings ID and a custom silver metallic gear squircle icon. macOS and wider iPad layouts use a persistent category sidebar and a right-side detail panel. iPhone and narrow tablet layouts use a full-screen Settings list with a profile summary; each category opens a separate detail view. The handheld Back navigation button returns from the selected category to the Settings list.

The Settings icon is a locally bundled, shared recreation of Apple's metallic three-gear artwork and is reused through the existing `gears` icon key across every app surface. The account summary and Profile category both use the same imported `blazer.webp` portrait source with circular cropping and a placeholder avatar only when loading fails.

Settings contains read-only profile information from the shared profile data, Light and Dark Appearance selectors, a website-only Brightness slider, all registered apps with their existing icons and launch actions, device-specific Home Screen restoration with an explicit confirmation, and device-specific Dock pin management. Dock controls use existing pin/unpin actions and capacity limits; a locked layout must be unlocked before its Dock can be edited. Home Screen reset delegates to the existing layout reset action and affects only the chosen device. No layout defaults are changed.

Accessibility includes a persisted Reduce Motion preference alongside the visitor's operating-system preference. When enabled, it suppresses decorative CSS transitions and animations, Dock magnification and bounce, and reduces Motion-based screen/window transitions. Appearance, brightness, motion preference, Dock pins and layouts continue to use the existing Zustand stores and their LocalStorage persistence. About System lists the versions and technologies declared in the project package. The Terminal menu supports `open settings`.

Desktop application windows open maximized by default. The shared window layer measures the available workspace below the menu bar and expands to the viewport's bottom edge whenever a visible window is maximized, removing the former reserved Dock-height gap. The Dock hides while maximized and retains its existing bottom-edge reveal behavior. Restored windows return to their previous normal bounds; the ResizeObserver recalculates the available area when the viewport changes. Mobile and compact-tablet windows continue to fill their usable screen area, while wider tablets retain their existing floating/maximized behavior.

## Standalone Social Media and Email Apps

LinkedIn (`linkedin`), Instagram (`instagram`), Email (`email`) and GitHub (`github`) are standalone launchers registered alongside the existing applications. Their IDs are appended to the canonical ID list so saved Home Screen positions and existing Dock configuration retain their mappings. The local icon set uses a LinkedIn blue tile with the white `[in]` mark, Instagram's gradient camera mark, an Apple Mail-inspired blue envelope, and GitHub's white Invertocat on charcoal. These shared assets flow through the existing app icon component across Home Screens, Dock, Recent Apps references, Finder/Files and Settings installed-app references.

Activating LinkedIn opens the existing verified profile at https://www.linkedin.com/in/hariprasath-lv/; Instagram opens the owner-supplied https://www.instagram.com/hariprasath_dlh/; GitHub opens https://github.com/hariprasath-dlh; Email invokes `mailto:hariprasathdlhdlh@gmail.com`. Social profile links open a new tab using the shared application launcher. These direct-action apps do not create internal windows, running indicators or Recent Apps entries. Finder/Files lists the registered apps and activates them through the same launcher. Terminal supports `open linkedin`, `open instagram`, `open email` and `open github`. Existing Contact Me social rows and application identity remain unchanged.

## Phase 21 — Global animations and Recent Apps

Internal windows expand from the launcher in 400ms, collapse toward it in 350ms, and minimize or maximize in 300ms. Mission Control enters in 400ms and the selected preview expands in 350ms. The desktop grid centers one app, pairs two, emphasizes the first of three, balances four, and uses asymmetric or compact grids for larger collections. Previews retain application proportions and scroll offsets. Each desktop preview has a label below and a neutral close control at its upper right. Individual exits take 300ms and Close All staggers exits over 450ms. Handheld previews support horizontal navigation and direct upward drag dismissal. System and portfolio Reduce Motion preferences suppress decorative movement.

## Home Screen and widget corrections

Default desktop icons fill columns from the upper left, reserving saved positions and widget bounds first. Clock and Calendar start on the right and use translucent, theme-aware glass. Saved coordinates continue to override defaults. The phone starts on the first of two four-column pages with page dots and a stationary Dock. Hold an icon to edit, drag to an edge to change pages, and tap Done to finish. Manual placements continue to use the existing persisted layout.

## Developer Identity widget

The desktop right column contains World Clock, Calendar and Developer Identity. The identity button uses violet and burgundy glass, outlined HLV lettering, Barlow Condensed ExtraBold and Plus Jakarta Sans. Hover lifts it 4px, moves the arrow and plays a 750ms reflection. The status light breathes over three seconds. Reduce Motion suppresses these effects. Activation opens About Me. Dragging saves the identity position with the other desktop widgets. Compact heights use a neighboring column when the vertical stack cannot fit.

## Premium mobile home and system panels

The phone groups professional apps on page one beside the portrait widget, with social and personal apps on page two. Terminal and Music have Home Screen shortcuts alongside their default Dock pins. Saved placements override the defaults. Four-column pages use 56–62px icons, a transparent Dock and navigation symbols over the wallpaper. Downward swipes from the left and right status regions open Notifications and Control Center respectively. Swipe upward to dismiss. Notification Center shows local time and date. Control Center groups connectivity, simulated controls, website brightness and appearance into glass modules. The portrait lock screen uses ivory condensed time, an uppercase date, decorative flashlight and camera controls, and an upward wallpaper reveal. Motion preferences apply to entrance and minute transitions.

## Portfolio UI corrections
The percentage loader opens the lock screen directly. Recent Apps dismisses after its last exit and returns home after Close All. Handheld previews follow last-use order in an overlapping portrait strip. Mobile defaults prioritize Contact Me and Resume on page one and resources and media on page two. Saved placements take precedence. Home wallpaper supports horizontal swipes, and the lock clock uses lighter ivory numerals with a contrasting shadow. Desktop panels fit within viewport margins.

## Mobile Flip Flow
Horizontal Home Screen swipes move each complete page with up to 12 degrees of perspective rotation. A 430ms spring finishes or cancels the swipe. Reduce Motion and layout editing use immediate placement. Wallpaper and system controls stay stationary.

## Midnight Drive and touch verification
The desktop lock screen overlays the Mustang wallpaper with a lavender-white local clock and date, blazer portrait, name, Enter Portfolio button and keyboard hint. Unlock fades the overlay and briefly scales the wallpaper before the staggered desktop entrance. Reduced motion minimizes the reveal. On mobile, each independently scrollable Home Screen page reserves vertical panning for the browser so horizontal touch drags drive the 430ms Flip Flow spring. Touch regressions cover forward, reverse, repeated and cancelled transitions and compare mid-drag rendered frames with rotation disabled.

## Restored desktop menu bar
The desktop uses the functional Apple, foreground application, File, Terminal, Edit, View, Go, Window and Help menus with aligned triggers and the 150ms dropdown entrance. The status group uses the existing layout and Mission Control buttons, Wi-Fi indicator, supported battery reading, Control Center and live date/time notification trigger. Both panels stay within viewport margins.

### Desktop menu bar integration
The desktop menu order is Apple, Finder, File, Terminal, Edit, View, Go, Window and Help. Dropdowns use menuFadeIn, separators and reference shortcut labels. Unsupported commands appear disabled. Apple provides About Me, Settings, Recent Apps, Sleep, Restart and Lock Screen. View provides appearance and layout editing. The desktop status area retains the battery, Wi-Fi, clock, Mission Control, Control Center and notifications. Desktop layout editing is accessible from View.

### Empty Recent Apps
Desktop, tablet and mobile display “No Recent Apps” when the switcher opens without running apps. After 1.5 seconds the empty switcher fades back to the Home Screen or Desktop, respecting Reduce Motion. A populated switcher stays open. Closing the last preview or using Close All Apps returns home after the existing exit animation, without an additional empty-state delay.

### Desktop Signature Stack and Eclipse Clock
The desktop default places Developer Identity, Eclipse Clock and Calendar in that order, with a 24px right inset, 14px gaps and matching 24px smoked-glass corners. Saved widget positions continue to override defaults. Eclipse Clock combines a numberless analog dial, elapsed-minute gradient ring, local digital time and date. Desktop widgets reveal in sequence and respect reduced motion. Calendar navigation and the identity shortcut retain their existing behavior.

### Final desktop positions and compact mobile allocation
The desktop uses the approved responsive left icon grid and right Signature Stack. Desktop icon and widget positions are permanently locked and ignore visitor-saved coordinates. Desktop apps still open normally.
The phone reserves the top-right four cells for its photo and packs apps into consecutive usable slots across two pages. Default professional apps lead page one. Saved arrangements retain their relative ordering while obsolete gaps collapse. Verified after refreshing older saved arrangements at 320px, 390px and 430px widths. Desktop locking was verified at 1280px and 1440px widths.

### About Me introduction
Desktop, tablet and mobile share the approved single-paragraph introduction in src/data/about.json. Only “Artificial Intelligence and Data Science” and “Coimbatore, Tamil Nadu, India” are bold within the paragraph.

### About Me — The Unfolded Manifesto
The desktop Typographic Signature banner uses a compact composition of approximately 217px at full desktop width. Tablet and mobile retain their existing banner sizing. The personal manifesto uses a two-line condensed heading, a straight biography over a rotated paper layer, and the red ALWAYS EVOLVING. stamp. Paper rotation is −5° on desktop, −3° on tablet and −1° on mobile. The decorative layer unfolds once when it enters view and respects reduced motion. The biography remains a single paragraph with its approved wording and emphasis.
