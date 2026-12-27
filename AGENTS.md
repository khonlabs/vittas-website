# Vitthas website

The public website of [Vitthas](https://github.com/khonlabs/vitthas-demo). One page, built with TanStack Start into plain files. The product itself lives in the other repository.

The site is in English. Only the conversation with the project owner is in Thai.

## Structure

- `src/routes/index.tsx` is the order of the page, and `src/sections` has one file per section
- `src/scene` is the WebGL scene of the opening: `formation.ts` places the bars, `scene.ts` moves them with the scroll
- `src/data` has the facts that sections show, and `src/site.ts` every address that the site links to

## What the site may say

- Never invent a customer, a logo, a quote or a number. A number on the page has a source in the product's repository, such as `docs/wiki/evaluation.md`, and links to it
- Data of the sample shop has the "Sample data" tag. The names, times and errors come from `packages/simulator` of the product
- The pictures of the app show the sample shop, sent with the seed of its scenario (`simulate({ seed: scenario.seed })`), so they have the same numbers as the rest of the page
- Only show what is released. Check the product's releases before adding a framework or a feature
- `src/data/compare.ts` says when each product was checked and links to the source of each answer. Check again before changing it, and keep the group of rows where others are ahead

## How it looks

- Square, flat and gray, in JetBrains Mono. `src/styles.css` has the same colors as the dark theme of the app, so change both
- Red is only for what broke, blue only for links, and the other hues only for bars of a trace
- One solid white button per screen
- One failed `POST /orders` runs through the page: the opening finds it, the trace opens it, and the code shows its line

## How we write

- Plain, short English sentences. No long dashes, and no arrows in place of words
- Comments say why, when the code can't
- The page has to work without WebGL, without scripts, with reduced motion, with a keyboard and on a phone
- Before finishing, run `bun run check`, `bun lint`, `bun fmt` and `bun run build`, then look at the page at 390 and 1440 pixels wide
