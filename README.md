# Tali Network

[Tali Network](https://jointali.online/) connects brands with vetted creators from Indonesia and beyond. This repository contains the public campaign portfolio, the brand brief form and the free creator whitelist application.

The site uses static HTML, CSS and JavaScript. GitHub Pages serves the repository root on `main`. There is no build step or package installation.

## Preview locally

Run this command from the repository root with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open the [homepage](http://127.0.0.1:8000/) and [404 page](http://127.0.0.1:8000/404.html). Use the direct link for the 404 preview because Python’s server uses its own error page for unknown paths. Press Ctrl+C to stop the server.

**Local previews use the production form configuration.** Block outbound requests to FormSubmit or mock `fetch` before testing submissions. Avoid sending test data to the live inbox.

## Where to make changes

| File or folder | Purpose |
| --- | --- |
| [index.html](index.html) | Page sections, campaign figures, linked posts, forms, metadata and social previews |
| [styles.css](styles.css) | Color variables, typography, responsive layouts, focus states and reduced motion |
| [script.js](script.js) | Navigation, active section, form validation, FormSubmit requests and social links |
| [404.html](404.html) | Custom error page with root-relative links for nested URLs |
| [assets/campaigns/](assets/campaigns/) | WebP covers used in the portfolio |
| [assets/fonts/](assets/fonts/) | Latin WOFF2 files for Syne, Albert Sans and Spline Sans Mono, with their SIL Open Font Licenses |
| [assets/](assets/) | Creator illustration, Tali marks, icons and the 1200 × 630 [social preview](assets/og-image.png) |
| [CNAME](CNAME) and [.nojekyll](.nojekyll) | Custom domain and static publishing configuration |

## Maintain the portfolio

- Keep the founder’s track record separate from campaign credits. Use plain text for brand names.
- Verify figures against the source report. Keep the reporting date, platform, estimate labels and campaign-specific notes with the figures.
- Preserve the Hollyland Lark A2 credit exactly as **Via agency partner, Nov 2026 (11.11)**. Keep the partner anonymous.
- Include descriptive alt text, intrinsic dimensions and the original post URL when available. Check each cover on narrow screens.
- Keep the brand and creator form IDs, field names and `data-form` attributes aligned with `CONFIG.forms` in `script.js`. All client-side code is public.

## Release checklist

1. Preview at 1440 × 900 and 390 × 844. Check for horizontal scrolling, clipped text, missing images and console errors.
2. Test keyboard focus, the mobile menu and Escape. Check that **Start a campaign** and **Join creator whitelist** reach their respective forms.
3. Check that controls are at least 44 × 44 CSS pixels. Maintain contrast of at least 4.5:1 for text and 3:1 for control boundaries. Verify reduced motion and layout stability while fonts load.
4. Merge the reviewed change into `main`. Follow **pages build and deployment** in [GitHub Actions](https://github.com/rezaismailh/tali-landing/actions) for the matching commit.
5. Open [jointali.online](https://jointali.online/) in a fresh browser session. Check the homepage, campaign media, both contact sections and a missing path. The missing path should return HTTP 404 with the branded page and working links back to the site.
