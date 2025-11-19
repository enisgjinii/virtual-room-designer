# Virtual Room Designer - Management Guide

This guide is designed for non-technical users to help you manage the Virtual Room Designer application. It covers how to update prices, add new images, change text, and run the application.

## Table of Contents

1. [Managing Prices](#1-managing-prices)
2. [Managing Images](#2-managing-images)
3. [Managing Text & Translations](#3-managing-text--translations)
4. [Running the Application](#4-running-the-application)
5. [Troubleshooting](#5-troubleshooting)

---

## 1. Managing Prices

All product prices are stored in a simple file called `price-list.json`.

**Location:** `price-list.json` (in the main folder)

### How to Update Prices

1. Open `price-list.json` in your text editor.
2. You will see products organized by type (e.g., "oak_floorboard") and dimensions.
3. Find the specific grade (e.g., "Without knots") and finish (e.g., "varnish_transparent") you want to change.
4. Update the number next to the finish name.

**Example:**
To change the price of "Without knots" grade with "Transparent Varnish" to 60.00:

```json
{
  "grade": "Without knots",
  "brut_16mm": 44.0,
  "varnish_transparent": 60.0,  <-- Change this number
  "varnish_colored": 58.4,
  ...
}
```

**Important:**

- Do not remove the commas `,` at the end of lines.
- Use a dot `.` for decimals (e.g., `54.9`, not `54,9`).

---

## 2. Managing Images

The application uses optimized images for the flooring materials. When you add new images, you need to run a special command to make them load fast.

**Location:** `public/images/materials/`

### How to Add New Flooring Images

1. **Prepare your image:**
   - Make sure it is a `.jpg` or `.png` file.
   - Name it clearly (e.g., `oak-natural.jpg`).
   - Place the file in the `public/images/materials/` folder.

2. **Update the Code (Optional but Recommended):**
   - If this is a *new* material type, you may need to add it to `lib/parquet-config.ts`. If you are just replacing an existing image, keep the filename the same.

3. **Optimize the Images:**
   - After adding or changing images, you must run the optimization script. This creates the small blurry placeholders and fast-loading thumbnails.
   - Open your terminal (command prompt).
   - Run the following command:

     ```bash
     pnpm generate:images
     ```

   - You will see messages saying "Generated thumbnail..." and "Generated blur data...".

---

## 3. Managing Text & Translations

All the text you see in the application (buttons, labels, descriptions) is stored in one file.

**Location:** `lib/translations.ts`

### How to Change Text

1. Open `lib/translations.ts`.
2. You will see a list of languages (e.g., `en`, `fr`, `de`).
3. Find the text you want to change inside the quotes.

**Example:**
To change "Upload Your Room" to "Start Designing":

```typescript
export const translations = {
  en: {
    uploadRoom: "Start Designing", // <-- Change text inside quotes
    ...
  },
  fr: {
    uploadRoom: "Télécharger votre pièce",
    ...
  }
}
```

**Important:**

- Be careful not to delete the quote marks `"` or commas `,`.

---

## 4. Running the Application

To see your changes or use the app, you need to run it.

### Start in Development Mode (for testing)

1. Open your terminal.
2. Type:

   ```bash
   pnpm dev
   ```

3. Open your web browser and go to `http://localhost:3000`.

### Build for Production (for the live website)

If you are deploying the website to the internet:

1. Run:

   ```bash
   pnpm build
   ```

2. Then run:

   ```bash
   pnpm start
   ```

---

## 5. Troubleshooting

**Problem: The new image isn't showing up.**

- **Solution:** Did you run `pnpm generate:images`? The app needs this step to "see" the new optimized versions of the image.

**Problem: The price shows as NaN or Error.**

- **Solution:** Check `price-list.json`. Did you accidentally use a comma instead of a dot (e.g., `50,00` instead of `50.00`)? Or did you miss a comma at the end of a line?

**Problem: The app won't start.**

- **Solution:** Check the terminal for error messages. Usually, it will tell you which file has a "syntax error" (like a missing comma or bracket).
