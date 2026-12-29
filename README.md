# Vittas website

The website of [Vittas](https://github.com/khonlabs/vittas-poc), which finds out why your backend broke. It is live at [vittas.dev](https://vittas.dev).

![A 500 made of black bars with red light behind it, and the words "Find out why your backend broke"](public/preview.jpg)

The page opens with a film that the scroll moves through: out of a 500, into the traffic, into the one request that failed, through its 16 steps, to the line that broke and back to the deploy that brought it. It is drawn with WebGL 2, without a library.

The docs are at [vittas.dev/docs](https://vittas.dev/docs).

## Run it

You need [Bun](https://bun.sh) 1.5 or later.

```sh
bun install
bun run dev
```

Open <http://localhost:3100>.

| Command | What it does |
| --- | --- |
| `bun run dev` | Runs the site and reloads on every change |
| `bun run build` | Builds the site into plain files in `dist/client`, checks that no link is broken, and makes the index that the search of the docs reads |
| `bun run check` | Types |
| `bun lint` | Lint. Add `--fix` to fix what can be fixed |
| `bun fmt` | Formats the code. CI runs it with `--check` |

## Change the docs

Every page is an MDX file in [src/docs/content](src/docs/content), and its path there is its address. A new page also needs a place in the menu, in [src/docs/navigation.ts](src/docs/navigation.ts). The search only works in the built site, so use `bun run build` and `bun run preview` to try it.

Pictures of the product are in [src/docs/images](src/docs/images). Take them again when a page changes: a new installation with the sample data, a window that is 1280 wide, at double scale, as WebP without loss.

## Deploy it

The build is plain files, so any web server can serve `dist/client`. The [Dockerfile](Dockerfile) does it with Caddy on port 80.

```sh
docker build --tag vittas-website .
docker run --publish 8080:80 vittas-website
```

When the address changes, change `ADDRESS` in [src/site.ts](src/site.ts) and the last line of [public/robots.txt](public/robots.txt). Link previews and search engines use them.

## License

[MIT](LICENSE)
