# Sentence Train

A phone-first web app that teaches young children (around 4–6) to build English sentences.
Hoot the owl leads one short lesson a day: recap, an animated story, say-it-after-me,
a clap-along chant, listening games, and "Your turn", where the child speaks and a grown-up ticks.

## Run

```bash
npm install
npm run dev
```

## Content

- `src/content/days/dNN.ts`: one file per day (sentences, scenes, story, chant, tip).
- `src/content/course.ts`: units, the planned path, and which days are built.
- `src/content/lines.ts`: everything Hoot says that is not a course sentence.

## Art

Pictures are made in ChatGPT in one consistent picture-book style.

- Sticker sheets (a grid of items on white) are cut into transparent stickers:
  `python3 scripts/slice_sheet.py raw/sheet.png 4 3 dog,cat,... public/art/sticker`
- Story animations (GIFs) are converted with `gif2webp -lossy -q 70` into `public/art/dayNN/`.
- Lesson art and voice are cached on first use, so the installed app works offline.

## Voice

Every line is pre-recorded with a Mac Premium voice:

```bash
npm run voice
```

It records only missing lines; `--force` re-records everything, `--prune` deletes unused clips.
Missing clips fall back to the browser's voice.

## Privacy

This repository is public. Never commit pictures of real children or their names.
A child's name and a recording of it are stored only on the device (Grown-ups screen).

## Deploy

Pushing to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
