# Scavenger hunt

A phone website that gives two people a scavenger hunt on foot in downtown San Mateo, running on the Bay Trail, or driving to Half Moon Bay. Photos, scores and location stay on the phone.

- `data.js`: the three kinds of hunt (`COURSES`) and their items, with the source and check date for each place, and coordinates for compass items
- `puzzles.js`: the puzzles. **Spoilers:** it holds every answer, so don't open it if you plan to play.
- `engine.js`: the game rules
- `app.js`, `style.css`: the screens
- `store.js`: saving on the phone
- `sw.js`: use without signal. Change `VERSION` with every release.

Run the rule tests with `npm test`. To try it on a computer, run `python3 -m http.server` here and open `http://localhost:8000`.

The Barlow fonts are under the SIL Open Font License, in `fonts/LICENSE`.
