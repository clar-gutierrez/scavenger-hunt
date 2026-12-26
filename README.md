# Scavenger hunt

A phone website that gives two people a scavenger hunt in Central Park and downtown San Mateo. Photos, scores and location stay on the phone.

- `data.js`: the hunt items, with the source and check date for each place, and coordinates for compass items
- `engine.js`: the game rules
- `app.js`, `style.css`: the screens
- `store.js`: saving on the phone
- `sw.js`: use without signal. Change `VERSION` with every release.

Run the rule tests with `npm test`. To try it on a computer, run `python3 -m http.server` here and open `http://localhost:8000`.

The Barlow fonts are under the SIL Open Font License, in `fonts/LICENSE`.
