# Portfolio

Source of <https://arashi133.github.io>, built with [Quartz](https://quartz.jzhao.xyz).

| Folder / file               | What it is                                       |
| --------------------------- | ------------------------------------------------ |
| `content/`                  | The pages. One subfolder per section of the site |
| `content/start-here/`       | Introduction                                     |
| `content/resources/`        | Books, courses, useful links                     |
| `quartz.config.yaml`        | Site title, theme, plugins                       |
| `quartz/`                   | Quartz itself                                    |
| `docs/`                     | Quartz's own documentation (not published)       |
| `.nvmrc`, `.python-version` | Node 22 and Python 3.12 version pins             |
| `.github/workflows/`        | `deploy.yml` builds and publishes the site       |

To add a section, create `content/<name>/index.md`.

## Preview locally

```sh
npm ci
npx quartz build --serve
```

Then open <http://localhost:8080>.

## Python environment

Optional; the site itself only needs Node. Uses Python 3.12, and `.venv/` is not committed.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

## Publish

Every push to `main` builds and deploys the site.

```sh
git pull
git add -A
git commit -m "Update content"
git push
```

Don't use `npx quartz sync`: it expects a `v5` branch and force-pushes.
