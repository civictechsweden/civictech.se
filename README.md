# civictech.se

[Civic Tech Sweden](https://civictech.se) is the Swedish network for civic tech.

## Run locally

Use the Ruby version in [`.ruby-version`](.ruby-version), Bundler and Node.js 26.

```sh
npm ci
bundle install
bundle exec jekyll serve
```

Open [localhost:4000](http://127.0.0.1:4000/) and press Ctrl+C in the terminal to stop the server.
To check the production build, run `npm run build && npm run check`.

## Edit content

| Path | Content |
| --- | --- |
| `_blog/` | Blog posts at `/blog/` |
| `_posts/` | Projects at `/projects/` |
| `_events/` | Events |
| `_groups/` | Local groups |
| `en/` | English pages |
| `_data/menu.yml` | Swedish and English navigation |
| `_includes/` | Shared elements such as the menu and footer |

Add WebPs to `_uploads/` and link to `/uploads/name.webp`. The build picks up optional `name.320.webp`, `name.640.webp` and `name.960.webp` variants alongside it.

## Contribute and publish

Open pull requests against `develop`. To publish, merge a pull request from `develop` into `main`.
Every push to `main` runs the [GitHub Pages workflow](.github/workflows/deploy-pages.yml).

For suggestions or help editing, [open an issue](https://github.com/civictechsweden/civictech.se/issues),
join [Matrix](https://app.element.io/#/room/#civictechse:matrix.org) or email hello(at)civictech.se.

## License

[GNU GPL v3](LICENSE)
