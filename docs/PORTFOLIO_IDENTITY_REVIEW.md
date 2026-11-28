# Portfolio identity balance — Task 03 review

Branch: `feat/portfolio-identity-balance`, based on the local Task 02 commit `89ca9da`.

Publishing state: local only. No push, merge, or deployment was performed.

## Audit and branch reconciliation

On 28 November 2026, the [live portfolio](https://kanishkdubey1946-del.github.io/portfolio/) and [live About page](https://kanishkdubey1946-del.github.io/about/) served the earlier v3 layout. The live homepage placed Evrayn after the engineering rows, and About still said “Frontend first. Curiosity everywhere.” `origin/main` pointed to `6ef0319`, the same v3 commit as local `main`. Task 02's flagship and research work was committed locally as `89ca9da` and had not been pushed. Task 03 therefore builds on that local work; publishing the final branch would include both tasks.

The [GitHub profile](https://github.com/kanishkdubey1946-del) confirms Founder of Evrayn, Agentic AI, frontend/UI/UX, IIT Patna and Mech-X positioning. [Evrayn's site](https://evrayn.com/) confirms its client work, experimentation, product direction and Studio/Labs/Ventures structure. LinkedIn redirected to its sign-in wall, so it was not used to verify a precise Mech-X appointment date. The ARD and Drishti manuscripts were not supplied; their research records remain public overviews with no invented paper metadata or download links.

## Before and after

| Area | Before Task 03 | After Task 03 |
| --- | --- | --- |
| Professional introduction | Frontend/UI/UX led the hero, About copy, entrance and search metadata. | Founder, agentic AI and research-driven product work lead; frontend/UI/UX remain explicit technical strengths. |
| About introduction | “Frontend first. Curiosity everywhere.” and three narrower paragraphs. | “Beyond the interface. Driven by curiosity.” with the four requested paragraphs and a prominent Visit Evrayn button. |
| About facts | Mech-X was the strongest purple card. | Evrayn is the strongest purple card with an official site link; Mech-X remains a clear leadership panel. |
| Engineering rows | AgroBot, Pushpak, Catalyst and COMET. | Tathya, ESC, Drishti, AgroBot, Pushpak, Catalyst and COMET, each with its purpose, personal contribution and correct case-study link. |
| Project previews | Text-only rows. | Real public Tathya, ESC and Drishti visuals reveal on desktop hover and keyboard focus, and appear inline on small screens. Other rows remain text based. |

The Task 02 flagship Evrayn, Tathya, MAHITI, four-card Work You Can Feel section, research archive, Mech-X designation, SwytchCode participation correction and HACKE DIARIES media workflow remain present. The robot entrance and visual system were retained.

## Preview files

These are local review captures under ignored `outputs/`:

- `outputs/task03-about-intro-desktop.webp` and `outputs/task03-about-intro-mobile.webp`
- `outputs/task03-about-panels-desktop.webp` and `outputs/task03-about-panels-mobile.webp`
- `outputs/task03-systems-desktop.webp` and `outputs/task03-systems-mobile.webp`
- `outputs/task03-evrayn-desktop.webp`

## Validation

- Static production build: 45 pages generated.
- `check:pages`: 45 pages and 956 local links/assets passed.
- `check:events`: 13 events and 7 diary albums passed.
- `check:research`: two public research overviews and unpublished-manuscript boundaries passed.
- `check:studio`: existing draft/media workflow passed.
- TypeScript: `npx tsc --noEmit` passed.
- Lint: zero errors; nine existing Next.js stylesheet/image advisory warnings.
- Browser widths 360, 390, 768, 1023, 1440 and 1920 CSS pixels: no horizontal overflow, broken images or clipped systems rows. About was also checked from 360 through 1440 CSS pixels.
- Automated WCAG 2.1 A/AA checks on the robot entrance, portfolio, About, research, project archive and the Tathya, ESC and Drishti case studies: zero violations. Accessible link labels in the entrance and archive were corrected during this pass.
- Keyboard focus reveals the Tathya row preview. With reduced motion requested, its transition duration is `0s`.
- `git diff --check`: passed.

## Remaining information and limits

- Original ARD and Drishti manuscripts or approved public records are still needed to establish final titles, authors, affiliations, research contribution and publication status.
- LinkedIn's sign-in wall prevented an independent check of the exact Mech-X appointment date.
- No approved standalone IIT Patna or Mech-X logo was found in the repository. The Evrayn website capture remains its authorized public brand visual.
- The public Tathya screenshot remains in use; a direct live Tathya outbound link was not added because screenshot approval did not cover that link.
- The nine lint warnings are pre-existing advisories in the Next.js path. Static GitHub Pages generation is the production publishing path.

## Review the exact diff

Task 03 delta: `git diff 89ca9da..HEAD`

Combined Tasks 02 and 03 against production main: `git diff origin/main..HEAD`

The corresponding patch files are `outputs/task03-delta.patch` and `outputs/task02-task03-combined.patch`. They are ignored local review artifacts and include the complete text changes.

## Deployment instructions after approval

1. Confirm that `origin/main` still points to the reviewed base. If it has moved, reconcile the branch and rerun all checks before publishing.
2. On the approved final branch, run `npm run build`, `npm run check:pages`, `npm run check:events`, `npm run check:research` and `npm run check:studio`.
3. Fast-forward local `main` to `feat/portfolio-identity-balance` and push `main` to `origin`. The committed generated HTML is what GitHub Pages serves.
4. Recheck the live `/portfolio/`, `/about/`, `/projects/` and `/research/` routes after Pages finishes updating.

No deployment command has been executed. The branch is ready for review.
