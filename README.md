This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Gift activities

The scrapbook catalogue offers two live gifts: krathong (`/create/krathong`) and Christmas (`/create/xmas`: a snow globe with secret presents, a Christmas tree and a photo booth). Other gift types were removed; their old links return 404.

Creation uses the existing `create_gift` RPC, `/g/[slug]`, counts, QR/share sheet, and Open Graph route. Model scenes export PNG (including a QR gift card on saved recipient links) and a rotating WebM video.

`lib/gift-engines/cake-builder.js` and `cake-schema.js` are captured source factories that nothing imports since the wrapped-box snow globe was replaced (candidates for removal). `cake.js` maps their fixed Three.js dependencies to the installed library; it does not load the source site's application runtime or services. Origin and SHA-256 records are in `lib/gift-engines/source-manifest.json`.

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
node scripts/qa-activity-layout.mjs
```

This checks the Christmas create/share/open flow (snow globe, tree, booth), the krathong pages, and mobile layouts without writing to a real database. Stop the fixture server after QA. These fixtures do not replace live verification of the reviewed SQL migration.

Assets are self-hosted under `public/gift-assets/`, with source and checksums in `provenance.json`. The original website's application runtime and services are not loaded. The viewer releases replaced geometry and disposes its resources on unmount.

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
