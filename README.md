# Horizon Web Studio

*Beyond the Ordinary.* Founder: Hussain.

Plain HTML, CSS and JavaScript. No libraries and no build step.

## Run it on your computer

    python3 -m http.server 8000

Then open http://localhost:8000. Use this instead of double-clicking `index.html`,
because the contact form only works from a web server.

## Effects matched to the reference recordings

- Menu panel that grows out of the navbar, with words rising one by one
- Text roll when the pointer is over a navbar, menu or footer link
- Diagonal page wipe. Browsers that cannot animate between pages, and files opened from disk, use a plain navy wipe instead
- Hero starts dark, brightens, then the words come in from a blur
- On computers and wide tablets, the project marker slides to the chosen thumbnail and turns 45 degrees at each step. Phones show no thumbnails
- Arrow on project images (on hover with a mouse, always visible on touch screens)

The navbar, menu and footer show the short name "Horizon". To change it, search `js/site.js` for `>Horizon<`.

## Screen sizes

- Computers: the hero is drawn for a 1536 x 864 screen and scales to other sizes (`--u` in `css/styles.css`)
- Phones and upright tablets: menu bar, then the black hole in the free space, then the text. On very short screens the page scrolls

## Light and dark mode

Dark is the default. The "Light mode" switch is inside the menu, and the browser remembers the choice.
The hero stays dark in both modes because the black hole picture has a black background.

## Contact form: activate it once

The form sends through FormSubmit (https://formsubmit.co), a free third-party service.
Visitors' form details pass through that service to your inbox.

1. Put the site online.
2. Send one test enquiry from the live site. The form will say it was not sent. That is expected the first time.
3. Open the activation email from FormSubmit in hussainmugal10@gmail.com (check spam) and click the link.
4. Send a second test and check that it arrives.

To use another service, change `formEndpoint` in `js/data.js` and check the reply check in `js/site.js`.

## Admin panel and analytics (new)

Private admin at `/admin/` (projects, image upload, analytics) using Supabase and Google Analytics 4.
Start with **SETUP-GUIDE.md**. If Supabase is not set up, the site keeps working from `js/data.js`.

## Edit content

- `js/data.js`: contact links, projects, services, package prices and features, process, highlight cards
  - Prices are in USD. A visitor outside the USA also sees one local currency (`currencies`, `countryCurrency` in this file). Add or change rates and exact prices there.
- Hell mode (red theme): hold the black hole for 2 seconds (or use the menu switch). Colours live in `css/styles.css` (`:root[data-heat="red"]`), the red picture is `assets/black-hole-red-2.webp`.
- `index.html`: hero, studio, section headings, final call to action
- `css/styles.css`: colours are at the top

To show a Horizon source-code link, add the repository URL to `source` for that project in `js/data.js`.

## Project images

| Project | File |
|---|---|
| Spider Web | assets/projects/spider_web_png.png |
| Horizon | assets/projects/web_horizon.png |
| Ahmed Homeo | assets/projects/ahemedhomeo.png |

These keep the names of the uploaded files. `.png` was added to `spider_web_png`, which had no extension.
