# CyberSense v1.0.0

[CyberSense](https://voltage522.github.io/CyberSense/) is a browser-based trainer for identifying online scams. It has two independent courses, 28 stages and eight exercise formats. The interface and lessons are available in Russian, Kazakh and English.

## Run locally

The site uses HTML, CSS and JavaScript. It needs no build step or database. From the repository root, run

```sh
python -m http.server 8000 --directory site --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). To use the optional Flask server, run `python -m pip install -r requirements.txt` and `python app.py`, then open [port 5000](http://127.0.0.1:5000/).

## Structure

| Path | Purpose |
| --- | --- |
| `site/index.html` | Home page, case studies and project information |
| `site/map.html`, `site/lesson.html`, `site/progress.html` | Course selection, practice and results |
| `site/js/data.js`, `lessons.js`, `cases.js` | Scenarios, lesson order and case studies |
| `site/js/exercises.js`, `lesson.js` | Answer checks, retries and scoring |
| `site/js/locale.js`, `site/js/lang/content.js` | Language selection and translations |
| `site/js/store.js` | Progress, streaks and daily goals |
| `.github/workflows/pages.yml` | Deploys `site/` to GitHub Pages on pushes to `main` |

Progress is stored in the browser's `localStorage`. Keep existing lesson indices stable when adding material. Exercises use fictional messages and do not send user input to a server.

[Sources and asset credits](SOURCES.md) · [Project by Ulan Yerzhanuly](https://github.com/voltage522)
