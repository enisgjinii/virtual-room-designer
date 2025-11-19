# Image & Price Guide (Non-technical)

This guide explains how to keep the right-side thumbnails (materials, patterns) fast and how to manage the price display options in the project.
It is written for non-technical users (product owners, designers, content editors): no code knowledge required — just copy/paste commands into a terminal when needed and follow simple steps.

---

## At-a-glance summary
- Thumbnails are optimized automatically for speed (small files appear quickly).
- We pre-generate small "thumbs" and lightweight blurred preview images so the UI remains smooth.
- Default UI now shows price totals and hides the step-by-step VAT calculation (it still uses VAT in totals).

---

## 1) Common tasks — what you might want to do

A. Add or update a material image (texture) used in the right sidebar
1. Add the new image to `public/images/materials/`.
2. Recommended file formats: `png`, `jpg`, `jpeg`.
3. Keep filenames simple and avoid special characters where possible (e.g., use `my-new-material.jpg`).
4. Run the optimization script to create a small thumbnail and a blur preview:

   ```bash
   # only if new `sharp` dependency is installed via pnpm
   pnpm install

   # generate both thumbs and blur placeholders
   pnpm generate:images
   ```

  What this does:
  - `pnpm generate:thumbnails` creates a small webp thumbnail at `public/images/materials/thumbs/<name>-thumb.webp`.
  - `pnpm generate:blur` creates a tiny base64 blur image and adds it to `lib/blur-data.json` that the app uses to show a placeholder while the real image is loading.

B. Replace an existing material image
1. Put the new image file in `public/images/materials/` with the same filename as the old image (overwrite).
2. Run `pnpm generate:images` so the small thumbnails and blur placeholders are updated.
3. Restart the site (`pnpm dev`) if needed, and refresh your browser.

C. Show/hide the detailed VAT calculation in the UI (non-technical requirement)
- The app now hides the detailed VAT calculation (e.g., `62.40 × 1.2 = 74.88 €`) by default. The totals and totals by m² still include VAT. No action required.

---

## 2) How to run the app (if you need to test changes locally)
(Only required for product owners or editors that want to see updates immediately.)

1. Open Terminal (Mac: Terminal app, Windows: WSL or PowerShell) and go to the project folder:

```bash
cd /Users/enisgjini/Desktop/virtual-room-designer
```

2. Install dependencies (run once, or if new dependencies were added):

```bash
pnpm install
```

3. Generate thumbnails and blur placeholders (so they can be used by the site):

```bash
pnpm generate:images
```

4. Start the development server and open the site in your browser:

```bash
pnpm dev
# open http://localhost:3000
```

---

## 3) Troubleshooting — common issues & how to fix

- Safe filenames: If `pnpm generate:images` fails on a file, open the file in Preview (Mac) or an image editor and SAVE it again as `.jpg` or `.png` (this often fixes format issues). Then re-run `pnpm generate:images`.

- `sharp` errors (unsupported image format): Convert the image to a normal JPG or PNG. You can do that in the Finder by opening and saving, or use any free image converter.

- Dev server error `port 3000 is in use`:
  - Close the other process or re-run `pnpm dev`. You can close the background Next process in Activity Monitor or by running:
  ```bash
  lsof -i :3000 -t | xargs -r kill -9
  pnpm dev
  ```

- Thumbnails not updating in browser after running the generator: clear the browser cache or do a force refresh (Cmd+Shift+R on macOS) or restart the dev server.

---

## 4) FAQ (for non-technical users)

Q: Do I need to edit code to add an image to the sidebar?
- No. Add the image to `public/images/materials` and run `pnpm generate:images`.

Q: Why is a blurred placeholder useful?
- A small blurred preview is shown instantly while the bigger image loads. This avoids layout shift and makes the UI feel snappier to the user.

Q: What if a generated thumbnail looks odd or too small?
- The thumbnails are small by design (fast); if you want a larger or better-quality thumbnail replace the generated thumb with a bigger one in `public/images/materials/thumbs` but keep filenames consistent.

Q: How are VAT and totals handled?
- The system computes correct totals and includes VAT in the final total. The detailed VAT formula is removed from the UI (it was causing confusion) but the math is preserved.

---

## 5) Optional: How to add this to your CI so images are always preprocessed on every build (simple suggestion)

If you use GitHub Actions or a similar CI system, add a step before the build that runs `pnpm generate:images` and persists `lib/blur-data.json` as part of the artifact or commit results to the branch (if you want the repository updated).

Example step (Github Actions snippet):
```yaml
- name: Install & generate images
  run: pnpm install && pnpm generate:images
- name: Build
  run: pnpm build
```

This ensures materials/thumbnail files and the blurred placeholders are always generated at build time.

---

## 6) Tips & best practices
- Avoid unusual characters in filenames (no apostrophes, accents, or percent-encoded chars) — they can cause problems with some tools.
- Use small JPEGs for thumbnails. Thumbnails live in `public/images/materials/thumbs`.
- If you care about high-quality product images, upload full-size images to `public/images/materials` and let the generator create the small thumb variants.

---

If anything in this guide needs to be more visual, I can add screenshots, step-by-step GIFs, or a short video to help non-technical collaborators follow along.

If you want me to add a simple GitHub Actions workflow file that runs `pnpm generate:images` and commits the results to the repo, tell me where you'd like those files to be stored and I can add it.
