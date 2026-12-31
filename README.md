# Party Games

A home screen web app for one iPhone. Plain HTML, CSS and JavaScript with no build step.

- Run it: `npm start`, then open http://localhost:8123
- Test the rules: `npm test`
- Add a game: write `games/<name>.js`, list it in `app.js` and `sw.js`
- After any change: bump `VERSION` in `sw.js`, or the phone keeps the old copy
- Put it online: `npm run build`, then drag `upload/` onto the Netlify site
