# civictech.se

[Civic Tech Sweden](https://civictech.se) is the Swedish network for civic tech.

## Run locally

Use the Ruby version in [`.ruby-version`](.ruby-version), Bundler and Node.js 26.
npm installs Bulma's Sass files. Jekyll compiles them with the site's theme.

```sh
npm ci
bundle install
bundle exec jekyll serve
```

Open [localhost:4000](http://127.0.0.1:4000/) and press Ctrl+C in the terminal to stop the server.
To check the production build, run `JEKYLL_ENV=production bundle exec jekyll build`.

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

### Import from Medium

Add article URLs to [`scripts/medium-blog-urls.txt`](scripts/medium-blog-urls.txt) and run
`python3 scripts/import_medium_blog.py`. The importer processes the whole list and can
overwrite existing posts. Review the changes in `_blog/` and `_uploads/blog/` before committing.

## Contribute and publish

Open pull requests against `develop`. To publish, merge a pull request from `develop` into `main`.
Every push to `main` runs the [GitHub Pages workflow](.github/workflows/deploy-pages.yml).

For suggestions or help editing, [open an issue](https://github.com/civictechsweden/civictech.se/issues),
join [Matrix](https://app.element.io/#/room/#civictechse:matrix.org) or email hello(at)civictech.se.

## License

[GNU GPL v3](LICENSE)
