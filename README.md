# बैठक कैफ़े (Baithak Cafe) - दोस्तों के साथ

Static website for Baithak cafe: Hindi logo, food corner, chai & coffee bar, game zone, craft (clay / mitti) corner, weekly activities and a browser arcade.

- No build step. Plain HTML, CSS and JavaScript modules. Open `index.html` through any static server (`python3 -m http.server`).
- Edit menus, prices, games list and events in `js/data.js`.
- Logo: `assets/logo.svg`.
- Animated scenes (game zone, pool, pottery, chai): `js/scenes.js` (canvas / SVG, original artwork).
- Arcade games: `js/arcade.js` (runner, leaderboard) and `js/games/` (original games).
  - Single player: Kulhad Kudo (platformer), Galli Guard (run and gun), Kulhad Breaker, Udti Patang.
  - 2-4 players on one keyboard or phone: Rangoli Race, Chai Pong, Reflex Battle, Rassa Kassi, Kaata Zero.

## Deploy (Cloudflare Pages)
Connect this repo in Cloudflare Pages with framework preset **None**, build command empty, output directory `/`.
