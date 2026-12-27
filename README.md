# CyberSense v1.1.0

CyberSense is a free, browser-based trainer for spotting online scams. Adults and families practise checking links, recognising suspicious requests and deciding what to do next. Each answer comes with an explanation.

[Open CyberSense](https://voltage522.github.io/CyberSense/) · [Run locally](#run-locally) · [Sources and credits](SOURCES.md)

The interface, lessons and quizzes are available in **English, Kazakh and Russian**. Videos have Russian and Kazakh versions. No account is required.

## Courses

| Course | Topics | Stages |
| --- | --- | ---: |
| Adults | Phishing by email and text, fake websites, messaging scams, online shopping, account security | 25 |
| Children and parents | Online games and social media | 10 |

Each of the seven topics has five stages. Start with two short lessons, work through ten practice questions, then take a quiz and a final challenge. In regular lessons, missed questions return for another try. In the final challenge, the third mistake ends the attempt.

The **70 practice questions** draw on documented scams and official warnings. For example, a classmate asks you to vote for a relative in an online contest. How would you check who sent the link? After answering, you can open the original advisory. The training conversations are fictional.

## Case studies and videos

**Case studies.** Browse 11 reports and advisories by audience. Each entry explains the situation, the scammer’s tactic and a safer response. The date refers to the source publication. You can copy a summary and its source link to share with someone else.

**Video library.** Choose from 10 stories, each available in Russian and Kazakh, for a total of 20 videos. Sources include Kazakhstan’s Ministry of Internal Affairs, Financial Monitoring Agency, National Bank and FinGramota. Filter by topic, audience or viewing status.

Each story has a three-question quiz. The two language versions share a best score, while each video has its own viewing record. A correct answer earns 10 XP. Retaking a quiz earns XP only for improvements, up to **300 XP** across the library.

## Progress and achievements

**My progress** shows completed stages, best scores, stars, viewing history and the XP needed for the next rank. The daily goal is 30 XP.

| Rank | XP required |
| --- | ---: |
| Beginner | 0 |
| Observer | 150 |
| Defender | 400 |
| Cyber guardian | 800 |
| Cyber expert | 1,200 |
| Security master | 1,800 |
| CyberSense legend | 2,500 |

The **10 badges** reward milestones such as finishing the family course, watching ten videos and earning XP seven days in a row. Each locked badge shows its requirements and current progress.

Existing scores and daily XP records count towards achievements. The five-lesson perfect run starts with v1.1.0 because earlier versions did not record the order of attempts. Quizzes, final challenges and videos do not affect that run.

Progress stays in the current browser’s `localStorage`. Use the same browser profile, protocol, host and port to resume. Clearing site data or resetting progress removes saved results and achievements.

## Run locally

The site uses HTML, CSS and plain JavaScript. It needs no build step or database. From the repository root, run the following command with Python 3.8 or later.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open [CyberSense locally](http://127.0.0.1:8000/) or go straight to the [video library](http://127.0.0.1:8000/videos.html). Embedded playback requires HTTP or HTTPS and access to YouTube. When you open an HTML file directly, use the YouTube link and return to the quiz.

### Optional Flask server

```sh
python -m pip install -r requirements.txt
python app.py
```

The Flask development server runs at [http://127.0.0.1:5000/](http://127.0.0.1:5000/). It uses a different port, so it has its own saved progress.

## Project structure

| Files | Purpose |
| --- | --- |
| [index.html](site/index.html), [home.js](site/js/home.js), [cases.js](site/js/cases.js) | Home page, quick test and case studies |
| [map.html](site/map.html), [data.js](site/js/data.js), [lessons.js](site/js/lessons.js), [practice.js](site/js/practice.js) | Course map, scenarios, lesson order and sourced practice questions |
| [lesson.html](site/lesson.html), [exercises.js](site/js/exercises.js), [lesson.js](site/js/lesson.js) | Exercises, feedback, retries and scoring |
| [videos.html](site/videos.html), [video-data.js](site/js/video-data.js), [videos.js](site/js/videos.js) | Video pairs, quizzes, filters and playback |
| [progress.html](site/progress.html), [store.js](site/js/store.js), [awards.js](site/js/awards.js) | Saved results, streaks, ranks and badges |
| [locale.js](site/js/locale.js), [content.js](site/js/lang/content.js) | Language selection and translations |

### Updating content

- Keep topic IDs and lesson positions stable. Append new lessons to preserve existing progress.
- Keep each video pair’s ID stable to preserve its quiz score. Viewing records use individual YouTube IDs.
- Add translations for new interface and exercise text. Document original reports, advisories and channel links in [SOURCES.md](SOURCES.md).

The [GitHub Pages workflow](.github/workflows/pages.yml) publishes the contents of `site/` on every push to `main`. You can also start it manually from GitHub Actions.

Created by [Ulan Yerzhanuly](https://github.com/voltage522).
