# joadoumie.github.io

Jordi Adoumie’s portfolio, built with React, TypeScript and Vite. The site uses self-hosted JetBrains Mono, a playable ASCII basketball court, a typing test, and a results terminal. The best streak and typing leaderboard are local to each browser.

## Local preview

Run these commands from the repository root with Node.js and npm installed.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open the local URL Vite prints. With dependencies already installed, only the second command is needed. Use the browser’s responsive device mode to try a phone at 390×844, landscape at 844×390, a tablet at 820×1180, and a desktop at 1440×900.

## Review checklist

- **Intro** — The bio streams automatically at 129 WPM. Try skip and replay, and watch the cursor while shooting.
- **Navigation** — Try the section links, the home prompt, and the footer’s back-to-top link. Press `?` for the keyboard guide, `Esc` to dismiss it and `j` or `k` to scroll. Scroll down to see the active section change.
- **Basketball** — Hold on the left side of the court for a three or nearer the hoop for a two. Release as the white marker crosses the green zone. The target widens as you move closer. Hold longer to catch the marker on the way back. Try missing early and late. Watch the score, shooting percentage, streak and best streak. The speaker toggles sound. Reset clears the run and preserves the best streak.
- **Keyboard play** — Tab to the court, move with the left and right arrow keys and hold and release Space to shoot. Press Escape during a hold to cancel without taking a shot.
- **Typing** — Follow the 129 WPM link. Play the optional bio replay or tap the words and start typing. The 15-second timer begins with the first character. Backspace corrects a mistake. Restart keeps the same words and new words shuffles them.
- **Terminal** — After the timer stops, try `results`, `submit reviewer`, `lb`, `help`, and `play-again`. Check the leaderboard after a reload. Scores are stored only on this browser when local storage is available.
- **Motion** — Try the operating system’s reduced motion preference. The intro should appear immediately and the idle court should be still. The meter and shot still work.

## Production build

```sh
npm run build
npm run preview -- --host 127.0.0.1
```

The build type-checks the site and writes static files to `dist/`. Preview serves that build locally. GitHub Pages deployment is handled separately by GitHub Actions.
