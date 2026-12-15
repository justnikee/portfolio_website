# Akoder local preview

[Akoder](https://akoder.xyz/) is preserved in `akoder/` from [Aditya Ojha’s source at 1a7f0b6](https://github.com/AdityaKodez/adityaojha/tree/1a7f0b6402a5b910f1608293b63153fd5aeffe39). Keep the [MIT notice](../akoder/LICENSE) with the code.

The reference runs independently of Nikhil’s portfolio. The root `npm run dev` still starts Nikhil’s site. Run the following from the repository root to start the reference at [127.0.0.1:3417](http://127.0.0.1:3417/).

```sh
npm --prefix akoder ci --ignore-scripts --no-audit --no-fund
npm run dev:akoder
```

Only the second command is needed once dependencies are installed. Next.js fetches the original Google Fonts during a fresh compile. Use `npm --prefix akoder test`, `npm --prefix akoder run lint` and `npm --prefix akoder run build` for the reference.

## Local differences

- The original profile, project URLs, contact destinations, sponsorship links and metadata remain in place for comparison. Replace these before publishing a personal version.
- The clone has its own Next.js root and hides the development badge. Vercel Analytics and the author’s Talvess script were removed. PostHog stays inactive without a key.
- Without service keys, the GitHub contribution calendar, visitor total and traffic charts use [public values from 15 December 2026 UTC](../akoder/config/reference-snapshot.json). The trend percentages are the displayed rounded changes. They belong to the reference site. Changing the profile’s GitHub username disables this snapshot.
- Payment checkout, sponsor updates and Discord suggestion delivery require the operator’s private service configuration. No accounts have been connected.
