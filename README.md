# CyberSense v1.0.0

[CyberSense](https://voltage522.github.io/CyberSense/) is a browser-based trainer for recognizing online scams. Learners inspect messages and links, choose a response and get an explanation after submitting an answer. The interface and lessons are available in English, Kazakh and Russian.

| Course | Topics | Stages |
| --- | --- | ---: |
| Adults | Email and text messages, fake websites, chat requests, online shopping, account security | 20 |
| Children and parents | Online games and social media | 8 |

Each topic has two lessons, a quiz and a final challenge. The courses use 31 scenarios and eight exercise formats. The home page includes six case studies with links to their sources.

## Run locally

The site uses HTML, CSS and plain JavaScript. It requires no build step or database. From the repository root, run the following command with Python 3.8 or later.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Progress is saved in `localStorage` for the current browser profile and site address. Use the same host and port to resume a course.

To run the optional Flask server instead, install the dependencies and start the app.

```sh
python -m pip install -r requirements.txt
python app.py
```

Flask serves the site at [http://127.0.0.1:5000/](http://127.0.0.1:5000/).

## Project structure

The static pages and scripts are in [site/](site/).

| Files | Purpose |
| --- | --- |
| [index.html](site/index.html), [map.html](site/map.html) | Home page, case studies and course selection |
| [lesson.html](site/lesson.html), [progress.html](site/progress.html) | Exercises and results |
| [data.js](site/js/data.js), [lessons.js](site/js/lessons.js), [cases.js](site/js/cases.js) | Scenarios, lesson order and case studies |
| [exercises.js](site/js/exercises.js), [lesson.js](site/js/lesson.js) | Answer checks, feedback, retries and scoring |
| [locale.js](site/js/locale.js), [content.js](site/js/lang/content.js) | Language selection and translations |
| [store.js](site/js/store.js) | Saved results, streaks and daily goals |

Progress keys include the topic ID and lesson position. Append new lessons to the end of a topic to preserve existing results.

The [GitHub Pages workflow](.github/workflows/pages.yml) deploys `site/` on every push to `main`.

[Sources and asset credits](SOURCES.md) · [Ulan Yerzhanuly](https://github.com/voltage522)
