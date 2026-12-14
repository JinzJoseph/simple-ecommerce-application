# LittleOak storefront

A no-login toy shop built with Next.js for Indian shoppers. Prices are displayed in INR, and the checkout collects an Indian delivery address before opening a prefilled WhatsApp message for the shop to confirm. The catalogue, cart, and checkout are client-side; no card details are collected and there is no server-side order processing.

## Run locally

```bash
npm install
npm run dev
```

## Configure WhatsApp ordering

Set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the shop's WhatsApp number in international format using digits only (no `+`, spaces, or dashes). For an Indian number, include the `91` country code, for example `919876543210`. The value is embedded in the site at build time. For local development, copy `.env.example` to `.env.local` and set the number there.

If the number is not configured, checkout will tell the shopper how to enable it instead of sending an order to an unknown recipient.

## Production static deployment

`npm run build` creates a static export in `out/`. Deploy that directory to any static host that serves `index.html` for the `/` route (for example, Vercel, Netlify, or Cloudflare Pages). Configure `NEXT_PUBLIC_WHATSAPP_NUMBER` in the host's build environment before building. Rebuild after changing the value.

Product images are loaded from Unsplash URLs, so the deployed storefront needs an internet connection to display them.

The product catalogue and prices in `app/page.tsx`, along with the delivery options, are sample values. Update them to match the shop's actual inventory, pricing, and delivery coverage before publishing.
