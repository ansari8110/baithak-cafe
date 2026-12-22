# बैठक कैफ़े (Baithak Café) - दोस्तों के साथ

A café website that people stay on: full menus, a game zone, craft kits, a weekly events calendar and a **free arcade with 16 browser games**.
Built with plain HTML, CSS and JavaScript. No framework, no game engine, no build step.

### ▶️ [Try it live: baithak-cafe-8vd.pages.dev](https://baithak-cafe-8vd.pages.dev)

[![Baithak Café home page](docs/screenshots/home.jpg)](https://baithak-cafe-8vd.pages.dev)

| Arcade | Chess, two players on one device |
|---|---|
| ![Arcade section with game cards](docs/screenshots/arcade.jpg) | ![Chess game open in the arcade](docs/screenshots/chess.jpg) |

## The problem it solves

Most café websites are a menu and a phone number, so visitors leave in seconds.
Baithak is a hangout café, and its website works the same way: friends can look at the food, see what's on this week and play a game together on one phone or keyboard.

## Features

- **Menus** for food, chai and coffee in tabs, with photos, prices and veg / non-veg tags
- **Game zone, craft corner and a weekly activities calendar**
- **16 arcade games**
  - Classics: Chess, Ludo, Pool, Match Masala, Four in a Row, Memory Match
  - Single player: Samosa Snake, Kulhad Kudo, Galli Guard, Kulhad Breaker, Udti Patang
  - Multiplayer: Rangoli Race, Chai Pong, Reflex Battle, Rassa Kassi, Kaata Zero
- **Leaderboard** saved on the visitor's device

## Engineering highlights

- **One small engine runs every game.** `js/arcade.js` handles the game loop, keyboard, touch, scores and replay. Each game only supplies its own update and draw functions.
- **Chess rules written from scratch**: legal moves, check, checkmate, stalemate, castling and automatic promotion to a queen.
- **Sound without audio files.** Effects are generated live with the Web Audio API.
- **Made for phones**: on-screen buttons, full screen play, and the game turns sideways when the phone is held upright.
- **Easy to edit**: every menu item, price and event lives in `js/data.js`.
- **Fails gracefully**: if a menu photo doesn't load, an illustration shows in its place.

## Run locally

```bash
git clone https://github.com/ansari8110/baithak-cafe.git
cd baithak-cafe
python3 -m http.server 8080
# open http://localhost:8080
```

## Project structure

```
index.html        Page sections
css/style.css     Styles and responsive layout
js/data.js        Menus, prices, game zone, craft kits, events
js/main.js        Tabs, cards and navigation
js/arcade.js      Game engine, input, scores, leaderboard
js/games/         The games: board, retro and multiplayer
js/sfx.js         Sound effects
```

## Deploy (Cloudflare Pages)

Connect the repo in Cloudflare Pages with framework preset None, an empty build command and output directory `/`.

---
Photos from [Unsplash](https://unsplash.com) under the free Unsplash License. The address and phone number on the site are placeholders.

Built by **Mohd Faisal Ansari** ([@ansari8110](https://github.com/ansari8110)), full-stack and mobile developer in Jaipur, India. Open to full-time roles and freelance work.
