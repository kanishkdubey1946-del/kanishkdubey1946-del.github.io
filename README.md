# Kanishk Dubey portfolio

The public GitHub Pages site is generated from `content/site.json` by `scripts/build-pages.mjs`. The generated HTML at the repository root is the deployment output. The Next.js/Vinext application supports the local content studio and a separate preview path.

```bash
npm ci
npm run build
npm run check:pages
npm run start
```

Open `http://localhost:5180/portfolio/` to review the production pages. For event albums, photographs and content maintenance, see [Owner guide](docs/OWNER_GUIDE.md). No credentials or browser upload endpoint are needed for the public site.
