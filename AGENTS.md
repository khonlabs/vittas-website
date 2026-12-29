# Vittas website

The public website of [Vittas](https://github.com/khonlabs/vittas-poc), live at [vittas.dev](https://vittas.dev). One page that opens with a film, and the docs at `/docs`, built with TanStack Start into plain files. The product itself lives in the other repository. What is merged into `main` goes live by itself.

The site is in English. Only the conversation with the project owner is in Thai.

## Structure

- `src/routes/index.tsx` is the order of the page. `src/sections` has one file per section, with its CSS next to it, and `src/base.css` has what all of them share
- `src/scene` is the film
  - `story.ts` says what the film looks like at each point of the scroll, and has its chapters
  - `world.ts` places every bar, `film.ts` and `shaders.ts` draw them
  - `stage.ts` runs the film with the scroll and shows the texts at their moment
  - `river.ts` is the traffic in the section where people pick a request
- `src/docs` is the docs
  - `content` has one MDX file per page, and its path is the end of its address. `images` has the pictures of the product
  - `navigation.ts` is the menu, and the build writes only the pages in it. Lists of frameworks have the same order everywhere on the site
  - `components/index.ts` lists what a page can use without importing it
  - `markdown.ts` turns the pages into components, and `commands.ts` writes the commands that are the same on every page. A code block in the language `install` holds names of packages and becomes tabs for npm, pnpm, yarn and bun. `SDK_VERSION` becomes the version in `src/data/sdk.ts`, which has to change with each release of the product
  - `search-index.ts` reads the index that Pagefind makes from the built pages
- `scripts/check-links.ts` fails the build when a link leads nowhere
- `src/data` has the facts that sections show, and `src/site.ts` every address that the site links to and what search engines and link previews are told

## The film

- One failed `POST /orders` runs through it. Everything is a bar: the 500, the traffic and the 16 steps of the request
- The light is behind things. It is white, and red where something broke
- The page keeps an empty box, `.numerals`, where it wants the 500 and the 200 to stand
- `data-mode` of the page says how it is shown: `film`, `still` for less movement, or `plain` without a picture. Every text has to make sense in all three
- To change when something happens, change the points of the curves in `story.ts`. Then look at each chapter on a wide and on a narrow screen

## What the site may say

- Never invent a customer, a logo, a quote or a number. A number on the page has a source in the product's repository, such as `docs/wiki/evaluation.md`
- The requests, the error, the log and the deploy come from `packages/simulator` of the product, and the page says that they are sample data
- Only show what is released. Check the product's releases before adding a framework or a feature
- The code for each framework is the same as on the Connect page of the product

## The docs

- They describe the released product. Change them together with the product, and take a picture again when its page changes
- A comment such as `// [!code highlight]` marks its line in a block of code and isn't shown. Mark the lines that readers add
- `scripts/write-markdown.ts` writes each page as Markdown too, for AI assistants. A new component needs a case in it
- Links between pages start with `/docs/`. The text after the language of a code block is its title, and a `Tabs` around titled blocks shows one at a time
- `title` and `description` of a page are its heading, its first lines, and what search engines show

## How it looks

- Square and monotone, dark in the film, and white below it and in the docs. Red is only for what broke
- Hubot Sans for everything, JetBrains Mono for code. Zeros come from `src/fonts/plain-zero.woff2`, because the zero of Hubot Sans has a bar through it
- One solid button per screen

## How we write

- The way you would explain it to a colleague: plain, short English sentences, and contractions are fine. No long dashes, and no arrows in place of words
- Comments say why, when the code can't
- The page has to work without WebGL, without scripts, with reduced motion, with a keyboard and on a phone
- Before finishing, run `bun run check`, `bun lint`, `bun fmt` and `bun run build`, then look at the page at 390 and 1440 pixels wide
