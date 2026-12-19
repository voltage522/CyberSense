# CyberSense

An interactive trainer that teaches you to recognize online scams.

**Website:** https://voltage522.github.io/CyberSense/

> **Pre-release v0.1.0.** This is not the final version: exercises are still being reviewed,
> and things may change.

## What it is

CyberSense is a student project by Ulan Yerzhanuly. Instead of long articles, you practice on
realistic situations — text messages, emails, websites, chats and listings — and learn to tell
a normal message from a scam.

The interface and lessons are currently in Russian.

## How it works

- **Lesson map.** Five sections follow one path: the next lesson unlocks after the previous one.
- **Short lessons.** Each has a few exercises. After every answer you immediately see whether you were right, and why.
- **Different exercise types.** Judge a situation, spot the red flags in a message, find the real website
  address, reply to a scammer in a chat, sort items into groups, put steps in order, "true or myth".
- **Mistakes come back.** A wrong exercise is repeated at the end of the lesson.
- **Challenge.** Each section ends with a test of everything in it, with three "shields".
- **Motivation.** Experience points (XP), stars for lessons, a daily streak and a daily goal.

## Topics

1. Phishing in SMS and email
2. Fake websites
3. Messengers
4. Online shopping
5. Accounts and passwords

## Three possible answers

- **Safe** — no signs of a threat.
- **Suspicious** — worth checking through another, trusted channel.
- **Scam** — clear signs of fraud.

## Project structure

```text
cybersense/
├── app.py                   # Optional local Flask server for site/
├── requirements.txt         # Python dependency (flask>=3.0)
├── SOURCES.md               # Verified educational sources for scenarios
├── .github/workflows/
│   └── pages.yml            # GitHub Pages deployment from site/
└── site/
    ├── index.html           # Lesson path map
    ├── lesson.html          # Interactive exercise runner
    ├── progress.html        # Local progress summary & reset
    ├── css/style.css        # Design tokens, layout, responsive styles
    ├── img/                 # SVG logo and product illustration
    └── js/
        ├── data.js          # Topics, 25 scenarios, mini-quizzes, sources
        ├── lessons.js       # Lesson structure & interactive steps
        ├── exercises.js     # 8 exercise types
        ├── lesson.js        # Lesson queue, retries, shields & keyboard controls
        ├── map.js           # Winding lesson trail, cheatsheets & popovers
        ├── store.js         # localStorage progress, XP & daily streak
        └── ui.js            # Shared helpers, icons & simulated interfaces
```

## Run locally

No build step or database is required; all progress stays in browser `localStorage`:

```bash
pip install -r requirements.txt
python app.py
```

Then open `http://127.0.0.1:5000` (or serve `site/` with any static web server).

## Sources & Note

Educational guidance and scenario checks are mapped in [SOURCES.md](SOURCES.md).
This is a training tool, not a service for checking real messages. All people, phone numbers and
links in the exercises are fictional, and the simulated interfaces do not send anything.
