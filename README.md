# Shaid Hasan — personal academic website

A responsive, static site for GitHub Pages, based on Shaid Hasan's supplied CV and existing Google Site. The portrait sidebar and publication layout are inspired by https://adildsw.com/; implementation and styling are original.

## Preview locally

From this folder, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. No build tools or package installation are needed.

## Publish on GitHub Pages

Commit and push these files to `main`. In the GitHub repository, open **Settings → Pages**, select **Deploy from a branch**, and select **main / (root)**. The site will be available at https://shaid-hasan.github.io/ after GitHub finishes deployment. `.nojekyll` allows the static files to be served directly.

## Editing

- `index.html`: biography, news, publications, experience, service, and links. All content remains readable without JavaScript.
- `styles.css`: layout, typography, responsive rules, and print styles.
- `script.js`: publication filters/search, research deep links, and active navigation.
- `assets/shaid-hasan.jpg`: portrait recovered from Shaid's existing Google Site, displayed with CSS cropping.
- `assets/Shaid_Hasan_CV.pdf`: original supplied CV, offered as a download/view link.

For a new publication, duplicate an existing `<article class="publication">`, give it a unique `id`, and set `data-category` to `robotics`, `hci`, `review`, or `other`. Update the title, authors, venue, year, and link. Search and counts update automatically. Preserve submission statuses for unpublished papers.

Publication links are explicitly labeled Scholar searches; no unverified paper URLs or DOIs are included. Google Fonts is the only external page resource; system sans-serif fonts are used if it is unavailable. The site does not include analytics, cookies, or a contact-form service.

## Content sources

- Supplied `Shaid_Hasan_CV_UVA_v4_0.pdf` (profile, publication list and statuses, awards, grants, mentoring, experience).
- https://sites.google.com/view/shaid-hasan (research statement, news, portrait, Google Scholar link).

Profile content last reviewed December 24, 2026. This repository preparation does not itself publish changes.
