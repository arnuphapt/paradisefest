This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Gift activities

The existing scrapbook catalogue and gift routes also support:

- `/create/cake`: the extracted procedural cake engine, three shapes, four sizes, up to three tiers, individual sponge/filling layers, five frosting styles, seven piping tips, freehand piping, sprinkles, twelve toppings, edible photo/cream print with crop controls, writing/cookie letters, three candle styles, undo/redo, and a receiver's three-step box opening, candle blowing and slice view.
- `/create/bouquet`: three wrappers with paper/inner/ribbon colors, polka paper, size and bloom spread, 55 flower/foliage variants, wrapper capacity, automatic arrangement, drag/numeric stem placement, optional crochet toy, tag, headline and garland.
- `/create/crochet`: twelve 3D toys and an editable drawing that becomes a stitched shape.
- `/create/booth`: camera or four uploaded photos, ten booth styles, filters, stickers, and PNG strip download.
- `/create/ask`: a photo invitation with a persisted yes/no reply.
- `/create/tarot`: three selected cards from the 22-card deck, revealed individually.
- `/create/couple-cards`: two separate browser participants answer and guess; answers stay hidden until both submit.

Creation uses the existing `create_gift` RPC, `/g/[slug]`, counts, QR/share sheet, and Open Graph route. Original deeptalk and krathong flows remain in place. Christmas and Valentine retain their coming-soon state.

Cake and bouquet can include a letter photo, up to 60 seconds of recorded voice, a YouTube video ID/start offset, and a scheduled recipient countdown. All controls have custom appearance. Model scenes export PNG (including a QR gift card on saved recipient links) and a rotating WebM video. Invitation creation remains implemented but is hidden from the home catalogue.

`lib/gift-engines/cake-builder.js` and `cake-schema.js` are captured source factories. `cake.js` maps their fixed Three.js dependencies to the installed library; it does not load the source site's application runtime or services. Origin and SHA-256 records are in `lib/gift-engines/source-manifest.json`. The cake presets remain backward compatible with earlier stored gifts.

### Database prerequisite

Review `supabase/migrations/20261202090000_gift_activities.sql` and apply it to the **paradisefest** project before enabling the new gift types and invitation/couple interactions against a live database. The file extends the allowed gift types and adds RLS-protected interaction tables exposed only through bounded RPCs. It has been prepared but was not applied by Codex. Do not apply it to another project.

### Verification

```powershell
node --test scripts/test-activities.cjs
npm run build
```

The browser QA harness uses the existing REA installation's `playwright-core` and local Chrome. Its fixture backend is opt-in and is never imported by application code:

```powershell
$env:PARADISEFEST_QA_FIXTURES = '1'
node --import ./scripts/qa-activities-fetch.mjs node_modules/next/dist/bin/next start --port 3100
# Run in another terminal:
node scripts/qa-activities-browser.mjs
node scripts/qa-cake-bouquet.mjs
```

This checks all seven create/share/reveal flows, mobile layouts, and two isolated couple-game participants without writing to a real database. Stop the fixture server after QA. These fixtures do not replace live verification of the reviewed SQL migration.

Assets are self-hosted under `public/gift-assets/`, with source and checksums in `provenance.json`. The original website's application runtime and services are not loaded. Cake geometry is now built procedurally through the fixed local adapter; baked exports are retained for asset compatibility and offline evidence. The viewer releases replaced geometry and disposes its resources on unmount. `scripts/bake-cake-models.mjs` reproduces the baked cake evidence from the original extraction package; pass that package's absolute path as its first argument.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
