# Objava na GitHub Pages

Trebaju ti GitHub nalog i Git na računaru. Svugdje umjesto `TVOJ-NALOG` upiši svoje korisničko ime.

## 1. Upiši svoju adresu
Iz foldera projekta pokreni (radi u PowerShellu, CMD-u i Bashu):

```bash
node tools/adresa.mjs TVOJ-NALOG
```

Komanda upisuje link u README i u podešavanja, pa ponovo spaja igru.

## 2. Napravi repozitorijum
Na https://github.com/new upiši ime `zirko`, izaberi **Public** i ne dodaj README.

## 3. Pošalji fajlove

```bash
git init -b main
git add .
git commit -m "Zirko 3.0"
git remote add origin https://github.com/TVOJ-NALOG/zirko.git
git push -u origin main
```

## 4. Uključi stranicu
U repozitorijumu otvori **Settings**, pa **Pages**. Za **Source** izaberi **Deploy from a branch**, zatim granu **main** i folder **/docs**, pa **Save**.

Poslije nekoliko minuta igra je na `https://TVOJ-NALOG.github.io/zirko/`.

## Kasnije izmjene

```bash
npm run build
git add .
git commit -m "Opis izmjene"
git push
```

Folder `docs/` uvijek pravi build, zato mijenjaj samo `src/` i `static/`.

## Prije javne objave provjeri
- Pod kojim imenom i emailom Git potpisuje commit: `git config user.name` i `git config user.email`. Oboje je javno vidljivo.
- Licencu. Bez fajla `LICENSE` drugi mogu gledati kod, ali nemaju dozvolu da ga koriste.
