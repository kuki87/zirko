# Žirko: put do Velikog hrasta

Retro 2D platformska igra u jednom HTML fajlu. Mali žir trči, skače i skuplja ćilibar kroz pet svjetova i deset nivoa.

Veliki hrast je svijetlio cijeloj šumi, dok kraljica žižaka nije razbila njegovo svjetlo. Vjetar je odnio žireve, a ostao je samo najmanji. Žirko kreće da vrati svjetlo i braću.

**[▶ Igraj](https://kuki87.github.io/zirko/)** · [Trailer (30 s)](media/Zirko-trailer-30s.mp4) · [English](README.en.md)

![Snimak iz igre](media/pregled.gif)

## Šta ima u igri

- **Pet svjetova:** livada, podzemlje, krošnje, zimska šuma i tvrđava
- **Dva bossa:** ledena sova i kraljica žižaka, svako u tri faze
- **Priča:** uvod, rečenica pred svaki nivo, pet skrivenih crteža i dva kraja
- **Razlog za povratak:** petnaestoro braće (zlatni žirevi), 30 medalja i tri težine
- **Editor nivoa** na računaru, sa automatskim igračem koji provjerava može li se nivo preći
- **Tastatura, gamepad i dodir**, instalacija na telefon i igra bez interneta
- **Bosanski i engleski**, posebna jačina muzike i efekata (Podešavanja)

## Kontrole

| | Tastatura | Gamepad |
|---|---|---|
| Kretanje | strelice ili A i D | gljiva ili krst |
| Skok (drži za viši) | Space, Z, ↑ ili W | A |
| Trčanje i iskra | Shift ili X | X, B, RB ili RT |
| Čučanj, klizanje, ulaz u deblo | ↓ ili S | dolje |
| Pauza | P ili Esc | Start |
| Sav zvuk upali ili ugasi | M | Select |

Na telefonu se dugmad pojave sama. Vodoravno položen telefon prikazuje širi dio nivoa.

![Ledena sova](media/sova.png)

## Kako je napravljeno

Čisti JavaScript, Canvas i Web Audio, **bez ijedne biblioteke**. Svi spriteovi, pozadine, font, muzika i zvukovi nastaju u kodu.

| Fajl u `src/` | Uloga |
|---|---|
| `0_jezik.js` | engleski prevodi i izbor jezika |
| `0_pwa.js` | instalacija i rad bez interneta |
| `1_cfg.js` | brzine, skok, gravitacija, težine |
| `2_art.js` | spriteovi, pločice i font |
| `3_levels.js` | nivoi i pretvaranje nivoa iz editora |
| `4_world.js` | fizika, sudari, protivnici i bossovi |
| `5_audio.js` | muzika i efekti |
| `6_render.js` | crtanje svijeta i ekrana |
| `7_game.js` | unos, stanja igre i glavna petlja |
| `8_solver.js` | automatski igrač |
| `9_editor.js` | editor nivoa |
| `10_prica.js` | uvod i krajevi |

Fizika (`4_world.js`) ne zna ništa o crtanju ni o zvuku. Zato ista igra radi i u testovima, bez browsera.

## Pokretanje

Potreban je Node.js 22 ili noviji. Nema paketa za instaliranje.

```bash
npm run build   # spaja src/ u docs/ i dist/zirko.html
npm start       # http://localhost:8080
npm test        # nekoliko minuta
```

`dist/zirko.html` je cijela igra u jednom fajlu i otvara se duplim klikom.

## Testovi

Automatski igrač (beam search nad pravom fizikom) provjerava:

- da se svaki nivo može preći na sve tri težine i da se oba bossa mogu pobijediti
- da je svih 15 zlatnih žireva i svih pet crteža dostupno
- da se novi nivoi mogu preći na TEŠKO bez ijednog udarca
- da u 500 nasumičnih partija junak nikad ne završi u zidu
- da editor razlikuje prohodan i zazidan nivo
- da svaki tekst ima engleski prevod, da stane na svoje mjesto i da font ima sva slova
- da tekst priče stane na ekran i da se tajni kraj otvara tek kad su svi na broju

## Gdje se čuva napredak

U `localStorage` tvog browsera. Ništa se ne šalje na server.
