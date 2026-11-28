# Portfolio owner guide

## Edit and preview the public site

1. Run `npm ci` once, then `npm run build` and `npm run start`.
2. Open `http://localhost:5180/portfolio/`. This serves the same generated HTML that GitHub Pages uses.
3. Edit public text in `content/site.json`, or run `npm run dev:studio` and open `http://localhost:5173/studio/` to use the local editor.
4. In the studio, new projects, articles and events start as drafts. Draft records and unapproved media are saved under `.local/`, which Git ignores. The event media preview lets you approve or remove items, move them earlier or later, and choose a cover. Mark an event **Published** to put it in Achievements and **Diary Published** to add its HACKE DIARIES album.
5. Run `npm run build`, `npm run check:pages`, and review the changed pages again. The static preview does not automatically rebuild after studio saves.

The hosted GitHub Pages site has no editor or upload endpoint. The studio accepts requests only on localhost. Keep `.local/` and private originals off GitHub.

## Add an event album and photographs

```bash
npm run diary:init -- agentic-hour-2026
```

For a new event, use a new lowercase hyphenated slug and add the title after it, for example `npm run diary:init -- new-event-2027 "New event"`. Existing events copy their public metadata into a private review manifest.

1. Put your original `.jpg`, `.png`, `.webp`, `.heic`, `.avif`, `.mp4` or `.webm` files in `.local/diaries/<slug>/originals/`. Originals stay private and unchanged.
2. Run `npm run diary:import -- <slug>`. The script sorts filenames, skips duplicate file contents, creates aspect-preserving WebP images (up to 1800 pixels) and 720-pixel thumbnails, and strips image metadata, including GPS EXIF. Videos are copied without transcoding; remove any private video metadata before approval.
3. Edit `.local/diaries/<slug>/manifest.json`. Complete event date, location, organizer, project link, summary, story and optional reflection. For each item, write meaningful `alt` text and an optional `caption` or `credit`. Set `order` to arrange the gallery. Set `cover` to the `src` of an approved image. Set an item’s `published` flag to `true` only after reviewing its content and consent.
4. Run `npm run diary:preview -- <slug>` and open `http://127.0.0.1:5181/`. This private local page shows draft and approved media, captions and the selected cover path. Stop the server with Ctrl+C.
5. When ready, set `event.published` and `event.diaryPublished` to `true`, then run `npm run diary:publish -- <slug>`. Only approved media is copied into `public/media/hacke-diaries/<slug>/` and referenced in `content/site.json`.
6. Run `npm run build`, `npm run check:pages`, and review `http://localhost:5180/hacke-diaries/<slug>/` at desktop and mobile widths.
7. Review the Git diff, then publish through your normal GitHub Pages branch workflow after approval. Commit the approved generated HTML, `content/site.json`, public media and source changes together. Do not commit `.local/`.

The script never publishes an image merely because it is present in a folder. Empty albums remain text-led and display no invented photo counts.

## Change an album later

Run `diary:init` once per album. You can add new originals and run `diary:import` again; existing media text and order remain in the manifest. Remove a media record from the manifest and run `diary:publish` to remove its public reference and retire the old public file into ignored `.local/retired/`. Unpublishing an event in the local studio moves its record to `.local/`; rebuild the static pages before deployment.

## Writing and other content

`content/site.json` contains only approved public records. Writing stays out of primary navigation until an article is ready. For each project, distinguish your own contribution from team features and keep status, limitations and source links current. The public résumé link points to `public/files/Kanishk-Dubey-Resume.docx`; update that file only with an approved version.

## Checks before publication

```bash
npm run lint
npm run build
npm run check:pages
git diff --check
git status --short
```

The production preview is `npm run start` on port 5180. The main routes are `/`, `/portfolio/`, `/projects/`, `/achievements/`, `/hacke-diaries/`, `/about/` and `/contact/`. The robot entrance is at `/`; returning visitors reach `/portfolio/` directly unless they add `?entrance=1`.
