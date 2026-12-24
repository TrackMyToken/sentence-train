# Sentence Train

A phone-first web app that teaches young children (around 4–6) to build English sentences.
Hoot the owl leads one short lesson a day, 60 days in all: a few things from earlier days, an animated story
in a new place with a new friend, saying it with Leo, a moving game ("Walk like a duck!"), a new kind of game
every day, one new "magic words" sentence, and "Your turn". From Day 21 every lesson also has a free chat. The phone listens by itself, so the child
talks, hears their own voice, and nobody has to tap. A pause button is always there, and a lesson that was stopped
halfway goes on at the same game later.

## Run

```bash
npm install
npm run dev
```

## Content

- `src/content/days/dNN.ts`: one file per day (sentences, scenes, story, chant, tip).
- `src/content/course.ts`: units, the planned path, and which days are built.
- `src/content/lines.ts`: everything Hoot says that is not a course sentence.
- `src/content/games.ts`, `more.ts`, `together.ts` (days 41 to 50) and `explain.ts` (days 51 to 60): the special games
  of the days; their screens are in `src/games/`.
- `src/content/moves.ts`: the moving game of every day, and the order of the games in a lesson (`flowOf`).
- `src/content/magic.ts`: magic words, 60 everyday sentences ("Help me, please!", "Can I play too?"), each with two
  little situations where the child's voice makes something happen, and one idea for home. A lesson teaches the next
  one the child does not know yet; older ones come back after longer and longer breaks.
- `src/content/titles.ts`: the title of every game. Hoot reads it when the child taps him.
- `src/engine/mic.ts`: hands-free listening (starts by itself, ends when the child is quiet).
- `src/engine/audio.ts`: plays every line. After a break the line starts again from its first word.
- `src/engine/hold.ts`: the break (pause button, or the app leaves the screen). Voice, music, pictures, microphone and
  camera stand still, and go on from the same place. Games therefore use `wait`, `clock` and `onBreak` from this file,
  never `setTimeout` or `performance.now`, for everything that happens in the lesson.
- `src/engine/store.ts`: progress, and the place in a lesson that was stopped halfway (`half`).
- `src/engine/ahead.ts`: fetches a lesson before it is needed. The start page does this for the next lesson.
- `npm run check` lists pictures that a lesson uses but that do not exist.

## Teaching order

- Beginner English first (days 1 to 31: naming, describing, who is doing what, likes, can, where, how many, mine and
  yours, asking), then yesterday (32 to 34), tomorrow (35), because and stories (37 to 39). Cambridge's tests for
  children (Starters, Movers, Flyers) put the same things in the same order.
- Days 41 to 50: the child starts the talk (wishes, ideas, asking somebody, his own day, the phone, there is, who is it,
  bigger, the biggest). Days 51 to 60: he explains (too big, but, don't, when, did you, going to, a recipe, a thing
  that, all the question words).
- Every fourth or fifth day is a review day. Every lesson starts with old sentences the child has to remember.
- Ready-made sentences (magic words) and moving games from the first day, listening before speaking, no correcting.
- A lesson takes about ten minutes. It cannot replace people who talk with the child: every lesson ends with one
  small idea for home.

## Art

Pictures are made in ChatGPT in one consistent picture-book style.

- Sticker sheets (a grid of items on white) are cut into transparent stickers:
  `python3 scripts/slice_sheet.py raw/sheet.png 4 3 dog,cat,... public/art/sticker`
- Story animations (GIFs) are converted with `gif2webp -lossy -q 70` into `public/art/dayNN/`.
- The start page fetches the pictures and the voice of the whole next lesson (3 to 11 MB). They stay on the phone, so
  this lesson, and all lessons that were played before, work without internet.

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
What the child says is played back once from memory and then forgotten. The front camera (Magic mirror,
Me on TV) is only shown on the screen. Nothing is recorded to a file or sent anywhere.

## Deploy

Pushing to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
The installed app looks for a new version whenever its first page comes on the screen, and starts it only there,
never in the middle of a lesson.
