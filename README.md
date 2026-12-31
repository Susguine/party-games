# Party Games

A home screen web app for one iPhone. Plain HTML, CSS and JavaScript with no build step.

- Run it: `npm start`, then open http://localhost:8123
- Test the rules: `npm test`
- Add a game: write `games/<name>.js`, list it in `app.js` and `sw.js`
- After any change: bump `VERSION` in `sw.js`, or the phone keeps the old copy
- Put it online: `npm run build`, then drag `upload/` onto the Netlify site

## Image credits

The power-up artwork in `images/powerups/` is Nintendo item art, used in Super
Speedball Charged under a written permission from Nintendo dated 2026-12-29.
That permission covers non-profit, freely available use only: the images may not
be sold, put behind a paywall, or used to make money, including through ads or
sponsorship. Nintendo keeps all rights to them, they are not public domain, and
nothing here implies Nintendo sponsors or endorses this project. The permission
can be withdrawn on 30 days' written notice. Keep a copy of the letter with the
project, and do not reuse these files outside it.
