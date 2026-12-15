# Nikhil Thakur

[doitnikhil.in](https://www.doitnikhil.in) is my personal portfolio and writing archive. I’m a frontend developer in Chandigarh building storefronts and web apps. This site uses Next.js, React and TypeScript, with an animated pixel skyline and rooftop drawn on canvas.

## Local development

Run these commands at the repository root.

```sh
npm ci
npm run dev
```

Open [the portfolio](http://localhost:3000) or the [skyline](http://localhost:3000/components/pixel-skyline) and [rooftop](http://localhost:3000/components/pixel-rooftop) playgrounds. Use `npm run dev:akoder` to serve the portfolio on port 3417.

## Posts

[Posts](https://www.doitnikhil.in/posts) lists published articles with category filters. To run it locally, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in your ignored `.env.local` file. Use the anonymous key with public read access to published rows. Article URLs keep their original `/posts/<slug>` paths.

## Pixel scenes

Try the [skyline](https://www.doitnikhil.in/components/pixel-skyline) or [rooftop](https://www.doitnikhil.in/components/pixel-rooftop) playground and copy the JSX for your settings. The homepage [Components section](http://localhost:3000/#components) links to both scenes. The full gallery stays hidden.

Run either command from a React project configured for shadcn.

```sh
npx shadcn@latest add https://www.doitnikhil.in/r/pixel-skyline.json
npx shadcn@latest add https://www.doitnikhil.in/r/pixel-rooftop.json
```

See the [skyline guide](components/pixel-skyline/README.md) and [rooftop guide](components/pixel-rooftop/README.md) for props and examples. Both scenes use the same canvas and colour utilities.

## Deployment

A push to `main` triggers the portfolio’s Vercel production build. The prebuild script generates the shadcn registry under `public/r/`. Each playground generates an install command for the host you are viewing. After editing a file referenced by `registry.json`, run `npm run registry:build` and `node scripts/build-registry.mjs --check` and include the generated files in the commit.

## Verification

```sh
npm test
npm run lint
npm run build
```

## Previous versions and credits

The [pre-redesign portfolio](https://github.com/justnikee/portfolio_website/tree/codex/portfolio-before-redesign-2026-12-15) and [earlier portfolio](https://github.com/justnikee/portfolio_website/tree/codex/old-portfolio) remain available on separate branches.

The design builds on [Aditya Ojha’s portfolio](https://github.com/AdityaKodez/adityaojha/tree/1a7f0b6402a5b910f1608293b63153fd5aeffe39) under the [MIT license](LICENSE). The original registry is archived in `registry/inherited/`.
