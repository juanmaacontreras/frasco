# Frasco

Group game for 20 to 30 people: everyone guesses how many candies are in a jar, the talk shows that the group's
middle number beats most of them (Galton 1907, Bernoulli 1713) and moves on to how a scout group plans together.

| Page | For | What |
|---|---|---|
| `index.html` | everybody's phone (the link goes by WhatsApp) | asks what the game is asking, else "Mirá la pantalla" |
| `pantalla.html` | projector or TV | the talk, 13 slides made from the real answers. Without a key: rehearsal with made-up ones |
| `control.html` | the presenter's phone | what to say, next and back, the real number, paper answers, hide an answer, start over |

Screen and control open with `#k=KEY` once; the browser keeps it. On the screen: arrows move, `F` full screen,
`C` loads answers by hand.

## How it works

- Plain HTML and JavaScript, no build. `lib/slides.js` is the talk (drawings in `dibujos.js`), `lib/juego.js` the
  numbers, `lib/vivo.js` keeps screen and control together, `lib/celu.js` is the phone.
- `db/frasco.sql`: two tables nobody can touch and the functions that are allowed. Phones only learn which question
  is open, never the real number nor other people's answers. It lives in the Supabase project of `sanjos`, with names of
  its own: it reads nothing from it.
- Without internet the screen still opens (after one visit), moves with the arrows and takes answers with `C`.
- Colours and icons of the phones come from `~/projects/estilo` (`estilo sync frasco`).

```bash
npm run dev     # the three pages with a database on this computer; prints the links
npm test        # numbers, database, and a whole game in real browsers (SHOTS=dir keeps pictures)
npm run online  # the same whole game on the published site; refuses to run on top of real answers
```

## Online

- https://juanmaacontreras.github.io/frasco/ (GitHub Pages; every push to `main` publishes it).
- The presenter's key is `FRASCO_KEY` in `.env.local` (gitignored); the database only has its sha256, in
  `frasco_game.key_hash`. Lost or leaked: make another one and update that row.
- Database changes: edit `db/frasco.sql` and run it whole in the project, it keeps the answers. `supabase db query` takes
  a single statement, so wrap it: `do $install$ begin execute $script$ ... $script$; end $install$`.
- The free plan pauses a project after about a week without use: `awake.yml` asks it something every three days. Still,
  run `npm run online` the day before.

## Decisions

- The group's number is the **median**, never the mean: one joke or typo ruins a mean, while the median always
  beats or ties at least half of the room. Ties are not counted as wins on screen.
- **Nothing hints at a number while people answer**: no drawn candies, no example number in the field, no picture in
  the WhatsApp preview. The full jar appears when the answers close.
- "¿Qué necesitan hoy los chicos?": answers appear live, one by one, without a counter (his call). Since they can sway
  the ones still writing, the presenter asks them to write first and look later.
- The real number is asked before leaving the first slide; without it the talk does not move on. Starting over clears it,
  and the paper answers too: an old rehearsal must never show up on the day.
- Labels carry no gender ("Más cerca: Sofi", "Más optimista", "Más prudente"): names come from the form.
- Everybody who coincided is shown, by groups; when nobody did, the two closest to each other ("Casi iguales").
- Aim for about 300 candies: people underestimate more as the number grows (Kao et al. 2018).
- Tone: warm, few words, no lecturing. Audience from about 20 to 50+, mostly without maths. Say "chicos", never
  "pibes", and "nosotros", not "ustedes" (he is one of the group). The closing line must not sound like an advert.
- No QR: he sends the link by WhatsApp. The screen is light only: it is the one he projects.
- People are plain one-colour figures with no face (he likes them so). What stands out is the San Jorge scarf: a yellow
  roll round the neck, wide-set black stripes that point down like arrows, a slide, two long tails cut on the slant.
- Jar: about 1 candy per ml (measured size of an M&M, 68 % random packing; Rocklets assumed the same, not checked).
  A 360 ml jam jar holds about 375, some 340 g.
- Portraits: public domain, from Wikimedia Commons (Galton by Eveleen Myers, 1890s; Bernoulli, engraving from the Great
  Soviet Encyclopedia, 1st ed.).
