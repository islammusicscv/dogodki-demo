# Dogodki — demo aplikacija za predavanja

Demo aplikacija predmeta **Razvoj spletnih rešitev**. Na predavanjih jo odkrivamo po delih:
vsak sklop ima svoj git tag (`be-s1` … `be-s6`, `fe-s1` … `fe-s6`).

Domena: dogodki in vstopnice. Namenoma drugačna od vaj (knjižnica), da predavanje ne izda rešitev.

## Prenos in zagon

Potrebuješ Git in Node.js 22.22 ali novejši (priporočeno 24 LTS).

```bash
git clone https://github.com/islammusicscv/dogodki-demo.git
cd dogodki-demo
npm install
cp .env.example .env      # od be-s4; Windows: copy .env.example .env
npm run start
```

Ko je objavljen nov sklop: `git pull`, nato `npm install` in `npm run start`.
Če se aplikacija po `git pull` ne zažene in javlja `Unable to connect to the database` (npr. `NOT NULL constraint failed`),
je sklop spremenil tabele: poženi `npm run reset` (izbriše `dogodki.db`) in aplikacijo zaženi znova.
Stanje določenega sklopa (npr. za zagovor): `git checkout be-s3`.

Aplikacija teče na `http://localhost:3000`, dokumentacija API-ja (od `be-s3`) na `http://localhost:3000/docs`. Ob prvem zagonu se baza `dogodki.db` napolni iz `seed.json`.
Za svež začetek: `npm run reset` (izbriše `dogodki.db`), nato `npm run start`.

Datumi v `seed.json` so relativni (npr. `"startsInDays": 45, "time": "19:00"`): ob ustvarjanju baze se izračunajo
od današnjega dne, zato so dogodki vedno v prihodnosti in so pri vsakem drugačni. `SEED_DATE=2026-10-01` izhodišče zamrzne
(uporabljajo ga preizkusi in posnetki za predavanja; lahko ga vpišeš tudi v `.env`).

Windows (PowerShell): če `npm` javi napako o izvajanju skript, enkrat poženi
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` ali uporabljaj `npm.cmd`.

## Preizkus

Zahteve so v mapi `requests/` (npr. `requests/be-s1.http`). Primer s curl:

```bash
curl -i http://localhost:3000/events
```

## Stanje po sklopih

| Tag | Kaj doda |
|---|---|
| `be-s1` | moduli, controllerji, servisi, repository; CRUD `/events`, vstopnice (branje), gnezdena pot, query parameter |
| `be-s2` | DTO-ji, class-validator, globalni `ValidationPipe`, `ParseIntPipe`, custom validator `@IsInFuture`, nakup vstopnic (cena na strežniku, 409 ob razprodaji) |
| `be-s3` | serializacija (koda vstopnice vidna samo kupcu), status kode (201, 204), enotna oblika napak, paginacija `GET /events?page=&limit=` z `X-Total-Count`, Swagger na `/docs`. **Pobriši bazo (`npm run reset`)** (nov stolpec). |
| `be-s4` | uporabniki, registracija in prijava (bcrypt, JWT), `GET /auth/me`, nakup samo s prijavo, `GET /tickets/me` (s kodami), spreminjanje dogodkov samo s prijavo. **Pobriši bazo (`npm run reset`)** in **ustvari `.env`** (`cp .env.example .env`). |
| `be-s5` | vloge (RolesGuard, `@Roles`), lastništvo dogodkov (organizator ureja samo svoje), 403, admin: `GET /users`, `PATCH /users/:id/role`. **Izbriši `dogodki.db`.** |
| `be-s6` | iskanje `GET /events?q=` (parametrizirano), CORS (seznam dovoljenih izvorov), helmet, konfiguracija v `src/config.ts` (razvoj/produkcija), atomarna rezervacija sedežev, `availableSeats`. **Pobriši bazo (`npm run reset`)** in **posodobi `.env`** (nov ključ `CORS_ORIGINS`). |

## Frontend (od `fe-s1`)

Spletni vmesnik (React + TypeScript) je v mapi `web/`. Teče proti temu API-ju (zato mora API teči):

```bash
# 1) v korenu poženi API (npm run start)
# 2) v novem terminalu:
cd web
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://localhost:5173
```

Dev strežnik mora teči na vratih 5173, ker API v `CORS_ORIGINS` dovoli prav ta izvor.

| Tag | Kaj prinese |
|---|---|
| `fe-s1` | React + TypeScript, tipiziran API klient (`apiGet<T>`), seznam in detajl dogodkov. |
| `fe-s2` | komponente s `children` (`Layout`, `Badge`), razvrščanje seznama (nova tabela, ne mutacija), detajl: odvisnost `[id]`, samodejna osvežitev prostih mest z `setInterval` + cleanup, naslov zavihka. |
| `fe-s3` | stanja nalaganja, napake in praznega seznama, iskanje `?q=` v URL-ju (prejšnja zahteva se prekine z `AbortController`), React Query (`@tanstack/react-query`) za detajl in moje vstopnice, prijava (`/login`), nakup vstopnice z invalidacijo predpomnilnika, `/tickets`, stran 404. **V `web/` poženi `npm install`** (nov paket). Prijava: obiskovalec iz tabele spodaj. |
| `fe-s4` | odzivna postavitev "mobile first" z dvema prelomoma (640 px, 960 px): seznam 1/2/3 stolpci (Grid), detajl s stranskim stolpcem od 960 px, glava s Flexbox, tabela vstopnic drsi znotraj okvirja; skupni komponenti `ui/Button` in `ui/Input` (posredujeta vse props, tudi `ref`), gumb »Počisti« pri iskanju. |
| `fe-s4-tailwind` | stranska različica `fe-s4` (ni na glavni liniji; objavljena, ko jo pokažemo na predavanju): isti vmesnik, izgled s Tailwind CSS 4 (razredi v komponentah, `@theme` v `styles.css`). Za primerjavo z navadnim CSS. **V `web/` poženi `npm install`.** |
| `fe-s5` | »Moji dogodki« (`/manage`, organizator svoje, admin vse), forma za nov dogodek (`/manage/new`) in urejanje (`/manage/:id`) z react-hook-form + zod (pravila kot `CreateEventDto`), cena v evrih → centi, med shranjevanjem onemogočen gumb, napake strežnika (400/403/409) v formi. **V `web/` poženi `npm install`** (nova paketa). Prijava: organizator iz tabele spodaj. |
| `fe-s6` | cross-browser: nova CSS funkcija `if()` s fallbackom v kaskadi (iskalno polje), `text-wrap: balance` kot napredna izboljšava; naprave: `@media (pointer: coarse)` — tarče vsaj 44 × 44 px na zaslonu na dotik, `:hover` samo z miško; dostopnost (WCAG osnove): vidni fokus, povezava »Preskoči na vsebino«, kontrasti popravljeni na ≥ 4,5 : 1. Preizkusi v dveh brskalnikih (npr. Chrome in Firefox) in v DevTools → način naprave. |

## Uporabniki za razvoj (od `be-s4`)

| E-pošta | Geslo | Vloga |
|---|---|---|
| `admin@dogodki.test` | `dogodki-admin` | admin |
| `organizator@dogodki.test` | `dogodki-org` | organizer |
| `obiskovalec@dogodki.test` | `dogodki-obisk` | visitor |
| `organizator2@dogodki.test` | `dogodki-org2` | organizer (od `be-s5`) |

Gesla so v `seed.json` samo zato, ker je to demo za razvoj; v bazi je le bcrypt hash.
Prijava: `POST /auth/login`, nato žeton v glavi `Authorization: Bearer <accessToken>`
(v `/docs` gumb **Authorize**).

## Kdo sme kaj (od `be-s5`)

| Zahteva | visitor | organizer | admin |
|---|---|---|---|
| `GET /events`, `GET /events/:id` | ✓ (tudi brez prijave) | ✓ | ✓ |
| `POST /events` | 403 | ✓ (postane lastnik) | ✓ |
| `PATCH /events/:id` | 403 | samo svoje (sicer 403) | ✓ |
| `DELETE /events/:id` | 403 | 403 | ✓ |
| `POST /events/:id/tickets` | ✓ | 403 | 403 |
| `GET /tickets/me` | ✓ | ✓ | ✓ |
| `GET /users`, `PATCH /users/:id/role` | 403 | 403 | ✓ |

Brez žetona je odgovor 401, z žetonom brez pravice 403. Nova vloga velja od naslednje prijave.

## Konfiguracija (od `be-s6`)

Vse nastavitve so v `src/config.ts`. V razvoju se preberejo iz `.env`; spremenljivka, ki je že nastavljena v okolju, ima prednost:

```bash
JWT_SECRET=drug-kljuc-za-preizkus-1234567890abcd npm run start      # macOS / Linux
```

S `NODE_ENV=production` se `.env` ne bere; vse mora biti nastavljeno v okolju strežnika, `JWT_SECRET` vsaj 32 znakov.

| Ključ | Pomen | Privzeto |
|---|---|---|
| `JWT_SECRET` | ključ za podpis žetonov | (obvezno) |
| `JWT_EXPIRES_IN` | veljavnost žetona | `1h` |
| `CORS_ORIGINS` | dovoljeni izvori frontenda, ločeni z vejico | `http://localhost:5173` |
| `PORT`, `DB_PATH` | port, datoteka baze | `3000`, `dogodki.db` |

## Struktura

```
src/
├── main.ts              # zagon aplikacije
├── app.module.ts        # korenski modul: baza + moduli
├── auth/               # prijava, registracija, JWT strategy, guard, @CurrentUser
├── users/              # uporabniki: entity, service
├── config.ts           # vse nastavitve na enem mestu (od be-s6)
├── common/             # skupno: validators/, filters/ (oblika napak), dto/ (napaka, paginacija)
├── events/              # dogodki: entity, dto/, controller, service, module
├── tickets/             # vstopnice: entity, dto/, controller, service, module
├── health/              # GET /health
└── seed/                # polnjenje baze iz seed.json
```
