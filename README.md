# Jewellery shop template

React, TypeScript, Vite and Tailwind CSS. Static site, no backend.

    npm install
    npm run dev      # local site
    npm run build    # production files in dist/

## Set up a new shop

Everything a shop changes is in `src/content/` and `photos/`. No component edits needed.

| Change | File |
| --- | --- |
| Name, phone, WhatsApp, address | `src/content/site.json` |
| All site colours | `src/content/collections.json` |
| Products | `src/content/products.json` |
| Pictures | `photos/` |

Also set the shop name in the `<title>` of `index.html`.

### Add a product

1. Put the photo in `photos/`. Dark or black backgrounds give the glow effect; white ones do not.
2. Add an entry to `products.json`. Use `"price": null` for "Price on request".
3. Run `npm run dev`, or `npm run content` if it is already running.

Photos are resized to WebP automatically. The build stops with a clear message if a photo is missing or a field is wrong.

### Add a collection

Add an entry to `collections.json`. The menu, home page arch, page and colours follow from it.

## Deploy

Import the repository in Vercel or Netlify. Build command `npm run build`, output folder `dist`.
Page links are already configured in `vercel.json` and `public/_redirects`.

## Photos

The demo photos are from Unsplash, listed in `photos/CREDITS.md`. Use the shop's own photos for a real launch.
