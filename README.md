# Night Arcade

One arcade cabinet, nine games: https://naokarri.github.io

- `index.html`: the cabinet (screen, joystick, buttons, game list)
- `cab.js`: the game list, and the wiring that turns cabinet controls into each game's keys
- `games/<id>/index.html`: the games
- `thumbs/<id>.webp`: 480x300 pictures for the list

## Add a game
1. Put it in `games/<id>/index.html`. Straight after its `<title>`, add `<script src="../../cab.js" data-game="<id>"></script>`.
2. Its title screen is a `#title` section holding its start buttons. Its other menus have the class `over`. Its main button has the class `go`.
3. Add `thumbs/<id>.webp`.
4. Add an entry to the list at the top of `cab.js`, saying what the joystick and I, J, K and L do.

## Good to know
- The arcade follows the visitor's clock: day, evening, last orders, after midnight, dawn. Add `?hour=2` to the address to see another time.
- The naokarri intro plays once per visit. A link straight to a game (`#grudge`) skips it.
- `window.EGG` in `cab.js` draws the objects that link the games. They are scenery only.
