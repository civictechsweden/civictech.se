# civictech.se

[Civic Tech Sweden](https://civictech.se) is the Swedish network for civic tech.

## Run locally

Install [Hugo](https://gohugo.io/installation/) 0.172.4 and [Node.js](https://nodejs.org/en/download) 26 (includes npm).

1. Run `npm ci` from the repo root to install Tailwind CSS and its CLI. Repeat when `package-lock.json` changes.
2. Run `hugo server` to preview the site at [localhost:1313](http://localhost:1313/). Hugo rebuilds the site and CSS as you edit.

To build the production site in `public/`, run `hugo --gc --cleanDestinationDir`.

## Edit content

Markdown lives in `content/`, with sections for `blog`, `events`, `groups` and `projects`.
Pair Swedish and English pages with `.sv.md` and `.en.md`. For different filenames, give both pages the same `translationKey`. Keep existing `url` overrides to preserve published links.

Edit navigation in `data/menu.yaml`, translations in `i18n/`, templates in `layouts/` and Tailwind styles in `assets/css/`.

Add WebPs to `static/uploads/` and link to `/uploads/name.webp`. Hugo picks up optional `name.320.webp`, `name.640.webp` and `name.960.webp` variants alongside it.

## Contribute and publish

Open pull requests against `develop`. To publish, merge a pull request from `develop` into `main`.
Every push to `main` runs the [GitHub Pages workflow](.github/workflows/deploy-pages.yml).

For suggestions or help editing, [open an issue](https://github.com/civictechsweden/civictech.se/issues),
join [Matrix](https://app.element.io/#/room/#civictechse:matrix.org) or email hello(at)civictech.se.

## License

[GNU GPL v3](LICENSE)
