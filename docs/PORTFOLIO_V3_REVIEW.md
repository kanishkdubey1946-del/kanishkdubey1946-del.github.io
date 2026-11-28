# Portfolio v3 review — 28 November 2026

## Architecture audit

The production GitHub Pages site is a static site rooted in this repository. `scripts/build-pages.mjs` reads `content/site.json` and `content/repositories.json` and writes `index.html`, each route’s `index.html`, `404.html`, `.pages-manifest.json`, `robots.txt` and `sitemap.xml`. The root entrance uses `scripts/landing-page.mjs`, `public/entry.js` and Spline. The remaining public routes use `public/portfolio.css`, `public/portfolio.js`, and the v3 styles and page templates. Generated HTML is committed for Pages. There is no `.github/workflows` directory in this snapshot; publication appears to rely on serving the committed root. The repository also has a Next.js/Vinext app, but `npm run build` runs the static generator. `npm run dev:studio` is the separate local content-editor path.

The editor in `components/portfolio/content-editor.tsx` and `build/content-studio.ts` can save text and upload actual local files. It is restricted to localhost; the hosted static site has no upload endpoint. The old editor wrote drafts into `content/site.json`, which is a public repository file. The new editor separates drafts and unapproved media into ignored `.local/` storage. The album importer follows the same publication rule.

The previous design had a recognizable robot entrance, editorial type, monogram, scroll motion, project cases and a photo-capable gallery. The production homepage nevertheless led with “student” and AI/IoT, placed frontend and UI/UX too far back, lacked Evrayn and current projects, and repeated photo placeholders. The original event gallery had image enlargement but no previous/next photo controls. The Next.js layout had global `noindex`; the static robots file allowed indexing.

## Professional source reconciliation

The [public GitHub profile README](https://github.com/kanishkdubey1946-del/kanishkdubey1946-del) confirms frontend and UI/UX as primary strengths, Evrayn founder and website work, Mech-X leadership, the Tathya win, Pushpak’s internal SIH result, and the documented individual contributions. The [Build What Moves India list](https://buildwhatmovesindia.com/top-250) shows Drishti at entry #118. The [GDG event page](https://gdg.community.dev/events/details/google-gdg-nagpur-presents-the-agentic-hour/) confirms the Agentic Hour event date and format; the winner and project association come from the owner and GitHub README. The [Evrayn website](https://evrayn.com/) publicly uses Studio, Labs and Ventures. The [FAR AWAY website](https://faraway.zuup.dev/) describes the Chandigarh University offline stage. LinkedIn returned access code 999 to automated retrieval in this review; the owner’s supplied corrections and prior source notes were used for dates and roles that could not be checked there. The client portfolio and live GitHub Pages site also failed in the text fetcher; their supplied URLs and locally available source were used. No private repository or unpublished research was inspected or published.

The old COMET case study claimed orchestration and API work. The latest public README describes Kanishk’s visible team-repository contribution as documentation, so the case now uses that narrower attribution. The old Code for Community day and RIT physical venue were not independently resolved in this review; the public records use `2026` and omit the unconfirmed venue. Build What Moves India and Fund My Crazy are labelled selections rather than physically attended finalist events. The FAR AWAY record explicitly documents physical attendance, per the owner’s correction. Academic CPI values were removed pending confirmation.

An HTTP HEAD link check found all retained project repositories, demos and event-source URLs responding with 200 on 28 November 2026. Three entries in the old repository directory returned 404 (`ESC---Buildx`, `HALO` and the misspelled `agobot-smart-irrigation-system`) and were removed from the public directory. ESC Connect retains its existing case URL but no longer links the unavailable Buildx repository. A 200 response checks reachability only; it does not verify that a live app works end to end.

## Creative direction

Three directions were compared against the existing site: **Creative Technologist** (editorial type and interface storytelling), **Intelligent Product Builder** (research diagrams and evidence), and **Technology Founder** (strong company and commercial presence). The implementation uses Creative Technologist as the main direction, with the evidence discipline of the second and the clear Evrayn and freelance presentation of the third. The existing white editorial system and monogram remain. Violet appears in limited accents and a dark founder panel; real site screenshots and an existing presentation photograph carry the visual proof. Motion is kept to the Spline entrance and small interactions.

## Information architecture and implementation

- `/` keeps the robot entrance. Visitors have an immediate direct portfolio link; returning visitors skip the scene. Spline loads after idle and is skipped for reduced motion or data saving.
- `/portfolio/` now leads with frontend, UI/UX and Evrayn; follows with recognition, shipped interface work, active AI research, collaborative engineering, entrepreneurship, services, HACKE DIARIES and leadership.
- `/projects/` and detail URLs retain the structured case-study system. New public case studies cover the portfolio, Evrayn, Tathya, MAHITI and Pushpak. Status, individual role, limitations and team attribution remain explicit.
- `/achievements/` keeps verified outcomes. Existing achievement URLs remain. The Agentic Hour and InnoHack records were added; selection records are distinguished from finals.
- `/hacke-diaries/` now has an editorial index and individual `/hacke-diaries/<slug>/` album routes. Achievement and diary records share source event data. Empty albums have one text-led cover each and no fake photographs or counts. The lightbox supports previous/next controls, arrow keys, Escape, focus return and a counter.
- `/about/` explains founder work, frontend/UI/UX focus, Mech-X leadership, education and early Atal Tinkering Lab involvement. `/contact/` gives clear routes for client, AI and collaborative work through the existing public email.
- `scripts/diary-media.mjs` provides local album creation, deterministic import, preview and explicit publication. WebP processing preserves aspect ratio and strips image metadata. Originals and unapproved files remain under `.local/`.

## Before and after

| Area | Before | Proposed v3 |
| --- | --- | --- |
| First-screen identity | Student and broad AI/IoT builder | Frontend developer, UI/UX designer, Evrayn founder |
| Frontend proof | Buried among general projects | Early, screenshot-led case studies and approved client link |
| Current work | Tathya and MAHITI absent | Separate active research and under-development cases |
| Diary | Repeated empty cards linking to achievements | Editorial archive, dedicated albums and reviewable media workflow |
| Draft privacy | Editor wrote drafts to public content JSON | Drafts and unapproved media stay in ignored local storage |
| SEO | Student-focused static metadata; Next.js noindex | Role-specific metadata, canonicals, OG images and public indexing |

## Open content and publication limits

The owner still needs to supply genuine event photographs, captions and approval for any extra client media. The Code for Community exact date, RIT finale venue, LinkedIn role start dates, and any newer achievements should be confirmed before adding more precise public claims. The current ESC demo and older repository URLs should be checked again near publication because live services can change. No fabricated testimonial, user-testing outcome, scientific accuracy figure, deployed kiosk, field water saving, patent detail or private research architecture is included.

## Local quality assurance

`npm run build` generated 41 public pages. `npm run check:pages` verified 764 local links and assets; `npm run check:events` verified 13 public events, seven diary albums, approved media references and the Tathya association. `npm run check:studio` exercised invalid input rejection, private draft persistence, image optimization, private thumbnail preview, media approval and retirement. TypeScript and `git diff --check` passed. ESLint completed with zero errors and nine warnings concerning manual stylesheet and image patterns, including one studio preview image.

The generated static site was inspected at CSS widths 360, 390, 768, 1024, 1440 and 1920 pixels across the homepage, diary, album, projects, about and contact routes. Those checks found no horizontal overflow or broken loaded images and one main heading per page. The mobile menu, reduced-motion entrance, and lightbox keyboard/focus controls were exercised. An automated axe scan of seven representative routes reported zero WCAG 2.0/2.1/2.2 A or AA violations after contrast corrections; this is an automated check, not a full accessibility certification.

Unthrottled local loopback measurements gave `/portfolio/` 67 ms to DOM content loaded, 174 ms to load, 342 KB transferred and nine requests; `/hacke-diaries/` 53 ms, 105 ms, 194 KB and five requests; `/projects/evrayn-site/` 50 ms, 94 ms, 217 KB and six requests. These are local measurements, not mobile network or Lighthouse scores. The root Spline scene remains a separate progressive entrance with a direct portfolio link.

Desktop and mobile review captures are in ignored `outputs/` files: `portfolio-v3-hero.webp`, `portfolio-v3-mobile.webp`, `hacke-diaries-v3-desktop.webp` and `hacke-diaries-v3-mobile.webp`. They are local review artifacts, not event photographs.
