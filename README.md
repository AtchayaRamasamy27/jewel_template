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
| All site colours, dark and light | `src/content/collections.json` |
| Spacing and page width | top of `src/index.css` |
| Products | `src/content/products.json` |
| Pictures | `photos/` |

Also set the shop name in the `<title>` of `index.html`.

### The Customise page

`/customise` lets a shop owner change the name, contact details, colours, collections and pieces without code.
It has no login and no server: changes stay in that person's browser until they are published.

1. The owner presses **Download my shop** and sends you `shop-content.json`.
2. Run `npm run import -- path/to/shop-content.json`. This replaces the files in `src/content/`.
3. Check with `npm run dev`, then commit and push.

Set `showCustomise` to `false` in `site.json` to remove the page from a client's live site.

The `promises` in `site.json` (hallmark, certificates, exchange) are examples. Keep only what the shop really offers.

### Add a product

1. Put the photo in `photos/`. Dark or black backgrounds give the glow effect; white ones do not.
2. Add an entry to `products.json`. Use `"price": null` for "Price on request".
3. Run `npm run dev`, or `npm run content` if it is already running.

If the piece is small or off-centre in the photo, add a frame. `x` and `y` are the centre of the piece
(0 is left or top, 1 is right or bottom) and `size` is how much of the photo to keep:

    "frame": { "x": 0.5, "y": 0.4, "size": 0.8 }

Photos are resized to WebP automatically. The build stops with a clear message if a photo is missing or a field is wrong.

### The figure

A collection with `"figure": "bride"` in `collections.json` opens with someone wearing the pieces. Scrolling moves
in on one jewel at a time, and every jewel can be tapped for its details. Remove the line to get the walk below, or
a plain banner. Visitors who ask their device for less motion get a still picture that can be tapped.

To use another photo, replace `photos/bride.jpg` (upright, 2:3, at least 2000 x 3000), change the outlines in
`scripts/make-figure.mjs` to follow the new jewels, and run `node scripts/make-figure.mjs`. Each jewel's `piece` is a
product id. The demo photo shows a real person: a real shop needs its own model, their written consent and its own jewels.

### The walk

A collection with `"walk": "hall"` in `collections.json` opens as a place you scroll through, with its first
8 pieces along the way and the full grid at the end. Remove the line to get a plain banner instead. Visitors
who ask their device for less motion always get the banner.

Each place is a folder in `public/scenes/` with `backdrop`, `pillar`, `lamp` and `flame` images.

Pieces are cut out of their photos automatically during the build. This works when the background is dark and
plain. A PNG or WebP that already has a transparent background gives the best result and is used as it is.

### Colours

Each collection has a `dark` and a `light` palette. `bg` is the page, `glow` the light behind it, `accent` the
buttons and highlights, `ink` the text. Jewels always sit on the dark palette, in both modes, because the glow
needs it. The build stops if a colour would make text hard to read.

The site opens in dark mode; the sun/moon button switches it and is remembered.

### Add a collection

Add an entry to `collections.json`. The menu, home page arch, page and colours follow from it.

## Deploy

Import the repository in Vercel or Netlify. Build command `npm run build`, output folder `dist`.
Page links are already configured in `vercel.json` and `public/_redirects`.

## Photos

The demo photos are from Unsplash, listed in `photos/CREDITS.md`. Use the shop's own photos for a real launch.
