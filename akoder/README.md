# hey, i'm aditya

this is my portfolio and a record of how i think about shipping products.

i help early-stage founders launch scoped saas mvps. my sweet spot is auth, billing, dashboards, admin tools, and the first core workflow that needs to get into users' hands quickly.

the site is open source because i want the work to be inspectable, reusable, and easy to learn from.

## the stack

built with the tools i use for actual product work

- **next.js 16** (app router)
- **tailwind css v4** + **shadcn ui**
- **typescript**
- **motion** for animations

## run it locally

clone the repo and install dependencies

```bash
git clone https://github.com/AdityaKodez/adityaojha.git
cd adityaojha
npm install
npm run dev
```

go to [http://localhost:3000](http://localhost:3000) and check it out.

## Pixel skyline playground

Run `npm run dev:akoder` from the parent repository and open
[Pixel skyline](http://127.0.0.1:3417/components/pixel-skyline). This direct
preview stays out of the portfolio navigation and search. See the
[component guide](components/pixel-skyline/README.md) for props and examples.

Run this command from another React project configured for shadcn while the
preview is running.

```bash
npx shadcn@latest add http://127.0.0.1:3417/r/pixel-skyline.json
```

The playground also generates a command for its current host. In `akoder/`,
run `npm run registry:build` after editing any file in `registry.json`. Check
the output with `node scripts/build-registry.mjs --check`. The inherited
registry is archived under `registry/inherited/`.

## contact

if you have a product idea, a clear user, and a realistic deadline, reach out.
dm me on [twitter](https://x.com/AdiKodez) or [email me](mailto:adityakodez@gmail.com).

if you found this useful maybe [buy me a coffee](https://buymeacoffee.com/adiKodez)

cheers
aditya

## license

this project is licensed under the [MIT License](./LICENSE).
