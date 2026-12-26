# Vitthas website

The website of [Vitthas](https://github.com/khonlabs/vitthas-demo), which finds out why your backend broke. It says what the product does, who it is for and how it compares with others.

![The Vitthas logo, built from the steps of traces, next to the words "Find out why your backend broke"](public/og.jpg)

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
| `bun run build` | Builds the site into plain files in `dist/client` |
| `bun run check` | Types |
| `bun lint` | Lint. Add `--fix` to fix what can be fixed |
| `bun fmt` | Formats the code. CI runs it with `--check` |

## Deploy it

The build is plain files, so any web server can serve `dist/client`. The [Dockerfile](Dockerfile) does it with Caddy on port 80.

```sh
docker build --tag vitthas-website .
docker run --publish 8080:80 vitthas-website
```

When the address changes, change `ADDRESS` in [src/site.ts](src/site.ts), which link previews and search engines use.

## License

[MIT](LICENSE)
