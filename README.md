# Shahid Khan — Portfolio

A static, frontend-only portfolio built with HTML, CSS, and vanilla JavaScript. It has no build step, backend, API, or dependency on the Stitch design folder.

## Run locally

- Open `index.html` directly, or use VS Code Live Server.
- For a local static server, run `python -m http.server 8000` from this folder and visit `http://localhost:8000`.

## Personalize

Edit [`js/config.js`](./js/config.js) to change the name, title, availability, contact information, profile image, project details, screenshots, and project links. `contactRecipient` is the address that receives prefilled contact-form drafts; the visitor must send the message from their email app.

- Update `email`, `contactRecipient`, and `whatsapp` to the addresses and number you intend to use. The contact form opens a prefilled email draft; the visitor must send it from their own email app.
- Set project `github` and `demo` URLs only when the correct destinations are known.
- Store project screenshots in `assets/images/` and reference them with relative paths. Projects without screenshots use numbered, typographic cover artwork; these covers are not screenshots. The StudyHub screenshot is currently missing, so its project cover is shown instead.
- The About section currently uses `assets/images/profile.jpg`. Replace the file or update `profileImage` in `js/config.js` to use another portrait; a clear placeholder appears if the configured image cannot load.
- Inter and Fira Code are bundled locally in `assets/fonts/` under the SIL Open Font License.

## Motion

Sections and project cards reveal with a subtle stagger as they enter the viewport. The animations respect the visitor's `prefers-reduced-motion` setting and use no animation library.

## Static hosting

Deploy this folder as-is to GitHub Pages, Netlify, Cloudflare Pages, or Vercel static hosting. `index.html` is the entry point; all site assets use relative paths.
