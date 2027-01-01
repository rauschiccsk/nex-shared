# Changelog — nex-shared

Zdieľaný FE dizajn-kit + utility pre ICC aplikácie. Každá verzia zodpovedá jednému git tagu
(`vX.Y.Z`). Aplikácie si nex-shared pripínajú na konkrétnu verziu a povyšujú sa opt-in
(NEX Studio auto-notify pri založení novej verzie aplikácie).

**Značky pri zmenách** — číta ich aj auto-notify prompt v NEX Studiu a vykresľuje ako odznaky:

| Značka | Význam |
|---|---|
| `[vzhľad]` | Mení vzhľad aplikácie → po povýšení treba **vizuálny re-check** (uvidíš ho v náhľade Vizuál). |
| `[API]` | **Nekompatibilná** zmena komponentu/propu → povýšenie môže vyžadovať úpravu v aplikácii. |
| `[nové]` | Nový komponent alebo voliteľná schopnosť (aditívne, nič nerozbije). |
| `[oprava]` | Oprava chyby. |

> **Pravidlo:** žiadna nová verzia (bump `package.json` + tag) bez záznamu v tomto súbore.
> Vynucuje to CI (`.github/workflows/changelog.yml`) — chýbajúca sekcia pre aktuálnu verziu = FAIL.

**Odsek pre Manažéra** (DEV-1330) — záznam verzie začína hneď pod nadpisom `## vX.Y.Z` tromi riadkami, ktoré NEX Studio
ukáže Manažérovi pri ponuke povýšenia namiesto technického záznamu:

```
Pre Manažéra: 1–3 vety po slovensky — čo si po povýšení všimnú ľudia, ktorí aplikáciu používajú
Mení správanie: áno | nie
Aplikácia doplní: čo musí aplikácia sama pridať či zmeniť | nič
```

`áno`, keď ľudia uvidia či zažijú niečo iné (nová funkcia, iná obrazovka, iný text, iné správanie; pri pochybnosti
`áno`); `nie` pri vnútornej oprave, skúškach, stavbe či možnosti, ktorá bez aplikácie nič nezmení. Každý údaj na jednom
riadku, bez mien z kódu — bez spätných úvodzoviek, značiek `[…]`, ciest s lomkou, mien s podčiarkovníkom či veľkým
písmenom vnútri slova; technický záznam so značkami nasleduje po prázdnom riadku. Stráži to
`scripts/check-changelog-manager-notes.mjs` v CI pre verziu v `package.json` a každú verziu novšiu ako v0.19.0.

---

## v0.58.0
Pre Manažéra: Aplikácia môže pri sivom tlačidle Uložiť povedať vlastný dôvod, prečo sa ešte nedá uložiť, napríklad „Vyplňte meno.“ Bez toho sa nič nemení.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Sivé „Uložiť“ povie dôvod, ktorý dá aplikácia** (DEV-1296). `SaveBar` má vlastnosť `blockedReason`:
  aplikácia ňou povie, prečo sa zatiaľ nedá uložiť („Vyplňte meno.“), a sivé Uložiť to pri nabehnutí myšou povie namiesto
  vety knižnice „Zatiaľ ste nič nezmenili.“ alebo „Najprv opravte pole s chybou.“. Bez nej sa nič nemení. Doteraz veta
  knižnice na tlačidle prebila dôvod, ktorý aplikácia dávala okolo neho — NEX HelpDesk mal v okne nového klienta
  s prázdnym menom pri Uložiť „Zatiaľ ste nič nezmenili.“, hoci nad tlačidlami stálo „Vyplňte meno.“.

## v0.57.0
Pre Manažéra: Potvrdenie vymazania používateľa a zrušenia relácie má červené tlačidlo ako každé iné vymazanie v aplikácii a kým server neodpovie, tlačidlá povedia „Pracujem…“. Zašednuté Uložiť a Zrušiť povedia pri nabehnutí myšou, prečo sa nedajú použiť.
Mení správanie: áno
Aplikácia doplní: nič

- `[vzhľad]` **Potvrdenie vymazania v Používateľoch a zrušenia relácie má tlačidlá knižnice** (DEV-1280). Potvrdzujúce
  tlačidlo je červené podľa témy ako každé iné vymazanie v aplikácii, druhé je bežné tlačidlo: v Používateľoch
  „Naozaj vymazať?“ — „Vymazať“ a „Zrušiť“, v Reláciách „Zrušiť reláciu?“ — „Áno“ a „Nie“. Doteraz si ich panely
  kreslili samy, malé a priehľadné, a v NEX Manageri vyzerali inak ako okno vymazania modulu. Kým odpoveď servera
  nepríde, obe tlačidlá čakajú a povedia „Pracujem…“.
- `[nové]` **`ConfirmInline`** — potvrdenie v riadku tabuľky (otázka, červené potvrdenie, druhé tlačidlo) pre aplikácie,
  ktoré potrebujú to isté vo vlastnej tabuľke.
- `[oprava]` **Zašednuté „Uložiť“ a „Zrušiť“ povedia prečo** (DEV-861). Pod formulárom (`SaveBar`) a pri nastavení
  v Systéme povedia pri nabehnutí myšou „Zatiaľ ste nič nezmenili.“, počas ukladania „Ukladám…“; nastavenie, ktorého
  ponuka sa nedá načítať, povie to. Zašednuté tlačidlo nastavenia v Systéme už nemení farbu pod myšou.

## v0.56.0
Pre Manažéra: Na mobile a tablete sú riadky ponuky, zoznamov a tlačidlá rovnako nízke ako na počítači, takže sa na obrazovku zmestí viac. S myšou sa nemení nič.
Mení správanie: áno
Aplikácia doplní: kontrolu vzhľadu obrazoviek na mobile

- `[vzhľad]` **Na dotykovej obrazovke je ovládací prvok najmenej 24 px, nie 44 px** (DEV-1102). Riadky ľavého panela,
  zbalené karty a riadky zoznamov boli na PC také nízke, ako treba, ale na mobile ich pravidlo pre dotyk naťahovalo na
  44 px (odporúčanie Apple). Najmenšia výška aj šírka tlačidla, záložky, výberu, poľa a `summary` na dotykovej
  obrazovke je teraz 24 px — minimum, ktoré žiada WCAG 2.2 na úrovni AA (2.5.8) —, takže riadok je na mobile rovnako
  nízky ako na PC. S myšou sa nemení nič. Po povýšení treba v aplikácii pozrieť obrazovky na mobile; výslovné
  `pointer-coarse:min-h-11` v aplikácii držia 44 px ďalej.

## v0.55.1
Pre Manažéra: V Nastaveniach na záložke Systém sa pole, ktoré smie byť prázdne, dá vymazať a uložiť; pole, ktoré prázdne byť nesmie, povie prečo. Doteraz vymazanie ostalo neuložené bez slova.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` **Nastavenia → Systém: vymazané pole sa uloží, alebo povie, prečo nesmie byť prázdne** (DEV-1095). V UAT
  NEX Finance 0.7.0 (29.12.2026) sa pole „Server pošty (SMTP)“, ktoré smie byť prázdne, nedalo vymazať: po „Uložiť“
  ostalo „neuložené“, žiadna hláška a po obnovení stránky bol späť starý server. Panel prázdnu hodnotu na server vôbec
  neposlal. Teraz ju pošle ako každú inú a rozhodne server šablóny: nastavenie s `allow_empty` uloží prázdne, inému
  odmietne vetou, ktorú riadok ukáže. Úprava v aplikácii nie je potrebná.

## v0.55.0
Pre Manažéra: Kým pole dátumu drží nesprávny alebo neexistujúci dátum, formulár sa nedá uložiť a sivé Uložiť povie „Najprv opravte pole s chybou.“ Doteraz sa mohol uložiť predošlý platný dátum.
Mení správanie: áno
Aplikácia doplní: úpravu formulárov s novým poľom dátumu, aby nesprávny dátum nikdy neuložili

- `[API]` `[oprava]` **`DateInput` dá aplikácii `null`, kým pole drží to, čo nie je dátum** (DEV-860). V UAT NEX Inbox
  2.3.1 (23.12.2026) pole po zadaní 31.02.2026 povedalo „Taký deň v kalendári nie je.“, ale „Zrušiť“ ostalo sivé.
  Po platnej zmene na 02.12.2026 a potom 31.02.2026 bolo „Uložiť“ aktívne a uložilo by 02.12.2026. Pole 0.54.0
  nesprávny text nechalo len pre seba a formuláre aplikácií pod `SaveBar` nemajú `<form>`, ktorý by ich zastavil.
  Teraz `onChange` dostane `null`, kým pole drží napoly zadaný dátum, neexistujúci deň alebo dátum mimo `min`/`max`,
  a `value` prijme `null` späť; prázdne pole je ďalej `""`. **Úprava v aplikácii:** hodnota poľa má typ
  `string | null` a `null` sa nikdy neuloží ani nepoužije ako filter; pod formulárom `SaveBar` s
  `invalid={hodnota === null}`; „Zrušiť“ vráti uloženú hodnotu do `value` a pole ju znova ukáže.
- `[nové]` **`SaveBar` — `invalid`**: „Uložiť“ zašedne a pri nabehnutí myšou povie „Najprv opravte pole s chybou.“,
  „Zrušiť“ ostáva aktívne. Skúška `test/date-input-in-a-form.test.mjs` píše do poľa a kliká v dokumente prehliadača
  (jsdom) presne vo formulári, aký majú aplikácie.

## v0.54.0
Pre Manažéra: Knižnica má nové pole dátumu: dátum ukazuje a prijíma v tvare 07.12.2026 v každom jazyku, má kalendár a nesprávny dátum neprijme. Obrazovky ho dostanú, až keď ho aplikácia použije namiesto doterajšieho poľa.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **`DateInput` — pole dátumu v tvare dd.mm.rrrr s kalendárom** (DEV-860). Aplikácie zadávali dátum poľom
  prehliadača (`type="date"`), ktorého tvar určuje jazyk prehliadača: po slovensky „07. 12. 2026“, po anglicky
  „12/07/2026“ — v NEX Inboxe 2.3.0 pod vetou, ktorá písala „07.12.2026“ (takých polí je 53 v deviatich aplikáciách).
  `DateInput` ukazuje a prijíma dátum v tvare dd.mm.rrrr v každom jazyku; prijme aj „7.12.2026“, „7. 12. 2026“ či
  „07122026“ a po opustení poľa ho ukáže ako 07.12.2026. Tlačidlo na konci poľa otvorí kalendár prehliadača.
  Aplikácia dostane dátum ako rrrr-mm-dd (`value`, `onChange`) ako z poľa prehliadača — a len skutočný dátum: nesprávny
  tvar, neexistujúci deň (31.02.) a dátum mimo `min`/`max` pole neprijme, povie vetou prečo a formulár sa dovtedy
  nedá odoslať. Rozbor a zápis dátumu sú aj samostatne (`parseDateInput`, `formatDateInput`). Výmena v aplikácii:
  `<Input type="date" value={v} onChange={(e) => set(e.target.value)} />` → `<DateInput value={v} onChange={set} />`.

## v0.53.1
Pre Manažéra: Zašednuté tlačidlo povie pri nabehnutí myšou, prečo sa nedá použiť, a kurzor ukáže, že naň kliknúť nejde.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` `[vzhľad]` **Zašednuté tlačidlo povie pri nabehnutí myšou, prečo sa nedá použiť** (DEV-858). `Button`,
  `IconButton` a triedy `.btn`, `.btn-primary`, `.btn-secondary` po zašednutí vypínali myš
  (`disabled:pointer-events-none`), takže prehliadač dôvod z `title` neukázal v žiadnej aplikácii — v NEX Inboxe 2.3.0
  ho nesú zašednuté „Načítať firmy“ a „Pripojiť VERTECO“ a nikto ho nevidel. Zašednuté tlačidlo teraz myš prijme, má
  kurzor zákazu (`disabled:cursor-not-allowed`) a kliknutiu bráni skutočný `disabled` ako doteraz; farba pri nabehnutí
  a stlačení platí len pre použiteľné tlačidlo (`enabled:hover:`, `enabled:active:`). Stráži to
  `test/disabled-reason.test.mjs`.

## v0.53.0
Pre Manažéra: V Nastaveniach na záložke Systém je zmenené nastavenie označené zelenou farbou namiesto farby témy. Knižnica má aj zelený pruh priebehu s percentami, ktorý môže aplikácia použiť.
Mení správanie: áno
Aplikácia doplní: nič

- `[vzhľad]` **Zmenené nastavenie je zelené** (DEV-726): v `SystemSettingsPanel` má stav „zmenené“ pruh vľavo a štítok
  v zelenej farbe témy (`--color-state-success-fg`, podklad `--color-state-success-bg`) a rovnako počet zmenených
  v hlavičke kategórie — doteraz farba akcentu (v NEX Inboxe fialová). Director pri skúške NEX Inbox 2.1.0: „…všetko
  funguje, len farebné označenie je fialové, chcel by som aby to bolo zelené.“ Chyba ostáva červená, neuložená zmena
  žltá, predvolená hodnota sivá.
- `[nové]` **`ProgressBar` — jeden pruh priebehu pre kokpit aj aplikácie** (DEV-730): riadok nad pruhom (čo je hotové
  vľavo, percentá vpravo) a zelená výplň; `failed` ju zafarbí na červeno. Doteraz ho mal len NEX Studio Visual; šablóna
  nex-app-kit ho od v0.34.0 používa pri práci na pozadí. Director: „…indikátor by som chcel zelenou farbou a s percentami
  ako už máme vo viacerých miestach“.

## v0.52.0
Pre Manažéra: Správa človeka v rozhovore s agentom má vlastnú jemnú farbu a nepletie sa s tlačidlom; správa agenta má tiež svoju. Farby sú dobre čitateľné v každej téme.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **Farby správ rozhovoru** (DEV-700): `--color-chat-own-bg`, `-fg`, `-border` (správa človeka) a
  `--color-chat-agent-bg`, `-fg`, `-border` (správa agenta) v každej téme a režime. Director pri NEX Finance: „Prompt
  ktorý som zadal má takú istú farbu ako tlačidlo, je to mätúce.“ Plná farba akcentu patrí tlačidlám; správa človeka je
  jemne tónovaná plocha. Stráž: text správ má kontrast aspoň 4,5 : 1 a plocha správy človeka je od každého plného
  tlačidla (akcent, rozhodnutie, úspech, nebezpečná akcia) aspoň 2,5 : 1. Používa ich súčasť rozhovoru šablóny
  nex-app-kit v0.33.0 (`ChatMessage`).

## v0.51.0
Pre Manažéra: Farebná téma Tlmené zaniká, ostávajú Šedé a Ostré; kto mal Tlmené, uvidí Šedé. Pribudla šiesta farba na rozlíšenie položiek, modrá.
Mení správanie: áno
Aplikácia doplní: odstránenie vlastných farieb pre tému Tlmené, ak ich aplikácia má

- `[vzhľad]` `[API]` **Téma Tlmené zaniká — ostávajú Šedé a Ostré** (DEV-686). Director: „Nastavenie Tlmené je zle
  čitateľné, prosím vyhodiť nevidím v tom zmysel. Zostane Šedé a Ostré“. `THEMES` má `sede` a `ostre`, `ThemeId` už
  nepozná `tlmene`; farby Tlmeného a jeho meno v katalógoch zmizli. Kto mal Tlmené (aj staré slovo `ziva` či
  `zakladna`), má Šedé — `themeOf` číta každé slovo, ktoré nepozná, ako Šedé. Aplikácia, ktorá má vo vlastnom kóde
  farby pre `data-theme="tlmene"`, ich môže pri povýšení zmazať — už sa nikdy nepoužijú.
- `[nové]` **Šiesta kategória — modrá** (DEV-685): `--color-category-6` a `--color-category-6-solid` vo všetkých
  témach; v kokpite farba Poradcu („Poradca z modrej farby sa stal zelený prosím dať tam modrú farbu.“).

## v0.50.1
Pre Manažéra: Tlačidlo vymazania, pole s chybou a chyba pri prihlásení majú červenú farbu podľa zvolenej témy.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` `[vzhľad]` **Aj súčasti knižnice berú farby z témy** (DEV-683). Tlačidlo nebezpečnej akcie (`Button`,
  `IconButton` variant `danger`) má `--color-danger-solid`, pole s chybou (`Input`, `Select`) okraj
  `--color-status-error` a chyba prihlásenia (`LoginForm`) farby chybového stavu. Po v0.50.0 tu ostala červená palety
  Tailwind, ktorú žiadna téma nemení. Skúška: v zdrojoch knižnice sa farba palety Tailwind neobjaví.

## v0.50.0
Pre Manažéra: Farebné témy Tlmené a Ostré menia celý vzhľad aplikácie — plochy, text, tlačidlá aj farby stavov — vo svetlom aj tmavom režime; téma Šedé ostáva bez zmeny. Tlačidlá aplikácie už nie sú vo všetkých témach fialové.
Mení správanie: áno
Aplikácia doplní: nič

- `[vzhľad]` `[nové]` **Každá téma je celá paleta** (DEV-683). Tlmené a Ostré už nemenia len pár slov: každá určuje
  plochy, okraje, text, akcent (tlačidlá, vybraná položka, zameranie), stavy aj roly, vo svetlej aj tmavej forme.
  Tlmené má jemne indigové plochy, levanduľový text a mäkký indigový akcent; Ostré čiernu a bielu so sýtym modrým
  akcentom. Šedé ostáva bez zmeny. Nové tokeny pre veľké časti obrazoviek, vo všetkých témach: úrovne stromu
  `--color-level-1..3`, rozhodnutie Manažéra `--color-decision` (text) a `--color-decision-solid(-hover)` (tlačidlo
  pod bielym textom), plné tlačidlá úspechu a nebezpečnej akcie `--color-success-solid(-hover)` a
  `--color-danger-solid(-hover)` a päť kategórií na rozlíšenie položiek `--color-category-1..5` s `-solid` pre pásik a okraj;
  v Šedom majú farby, aké tie miesta mali v kokpite. Skúšky strážia úplnosť palety, odlišnosť od Šedého v každej
  skupine, kontrast 4,5 : 1 každého slova na každej ploche a bieleho textu na tlačidlách a odstup odtieňov úrovní
  a kategórií. Každá téma má aj vlastnú stupnicu `--color-primary-50..950` (tlačidlá aplikácií `bg-primary-600`
  už nie sú vo všetkých témach fialové) a `--color-accent-text` — akcent ako slovo na ploche (vybraná položka ponuky,
  odkazový nápis), vždy 4,5 : 1; `NavItem` a ostatné slová knižnice v akcente ho používajú. Zelená „v poriadku“ je
  v Tlmenom a Ostrom žltozelená, aby sa nečítala ako tyrkysová „prebieha“ (skúška: úspech a informácia aspoň 55° od
  seba). Drobné úpravy: v Tlmenom tmavom odkaz `#a199ff`, v Tlmenom svetlom stavové slová o odtieň tmavšie, v Ostrom
  svetlom informácia `#007079` — kvôli kontrastu na plochách.

## v0.49.0
Pre Manažéra: Nastavenia na záložke Systém sú rozdelené do kariet podľa kategórie a každé nastavenie farbou aj slovom povie, či je predvolené, zmenené, neuložené alebo s chybou. Odkaz otvorí priamo vybranú kartu.
Mení správanie: áno
Aplikácia doplní: nič

- `[vzhľad]` `[nové]` **Systémové nastavenia v kartách a so stavom farbou** (DEV-678, DEV-679). Kategórie sú karty
  (keď nastavenia má viac ako jedna) s počtom nastavení a znakom pri neuloženej úprave či chybe; vybraná karta je
  v adrese (`?kategoria=`), takže odkaz otvorí tú správnu. Hlavička kategórie nesie farbu akcentu témy a počet
  „zmenené X z Y“. Každé nastavenie hovorí svoj stav farbou aj slovom — predvolené, zmenené, neuložené, chyba — z tokenov
  témy (aj Ostré). Typ hodnoty (STRING, INT…) sa neukazuje, kľúč len raz a drobne. Zrušiť a Uložiť ostávajú podľa DEV-520.

## v0.48.1
Pre Manažéra: V téme Ostré sa farby už nepletú: chyba je čisto červená a nič okrem úspechu nie je zelené. Témy Šedé a Tlmené sa nemenia.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` `[vzhľad]` **Ostré nemýli farbou** (DEV-657). Nezávislá previerka všetkých obrazoviek kokpitu v Ostrých
  našla zelenú cestu (commit pod „Zlyhalo“) čítanú ako úspech a purpurovú verziu vedľa koralovej chyby čítanú ako jedno.
  Kód je teraz výrazná neutrálna farba, chyba čisto červená; tmavé pásy stavov sú sýtejšie a varovanie vo svetlej
  podobe výraznejšie. Skúška stráži vo všetkých farebných témach, že žiadna farebná úloha nie je zelená a každá je
  aspoň 55° od chyby. Šedé a Tlmené sa nemenia.

## v0.48.0
Pre Manažéra: Farebné témy sa volajú Šedé a Tlmené, doteraz Základná a Živá, a pribudla téma Ostré so sýtymi farbami. Nikto o svoju voľbu nepríde.
Mení správanie: áno
Aplikácia doplní: premenovanie starých mien tém, ak ich aplikácia niekde používa

- `[vzhľad]` `[API]` **Témy sa volajú Šedé, Tlmené a Ostré** (DEV-656). „Základná“ je „Šedé“ a „Živá“ je „Tlmené“ —
  ich farby sa nemenia (anglicky Grey a Muted, maďarsky Szürke a Visszafogott). Slová tém sú `sede`, `tlmene`, `ostre`;
  slová `zakladna` a `ziva`, ktoré aplikácie uložili pred premenovaním, `themeOf` číta ako Šedé a Tlmené, takže nikto
  o svoju voľbu nepríde. Aplikácia, ktorá v kóde či skúškach menuje staré slovo, ho premenuje.
- `[nové]` `[vzhľad]` **Téma Ostré** (DEV-657) — sýte farby ako v Claude Code. V tmavej podobe takmer čierne neutrálne
  plochy, čisto biely text, sýta modrá pre názov, purpurová pre verziu, fialová pre odkaz, olivovozelená pre kód a plné
  sýte pásy stavov s jasnými slovami; vo svetlej podobe čierny text na bielom s tými istými odtieňmi. Každý odtieň je
  aspoň 35° od stavov aj od ostatných, každý text aspoň 4,5 : 1 (aj sivý v páse) a názov, verzia aj odkaz sú sýtejšie
  než v Tlmených — strážia to skúšky. Anglicky Vivid, maďarsky Élénk.

## v0.47.1
Pre Manažéra: V téme Živá sa farby už nepletú — názov, verzia a odkaz majú každý odlišný odtieň, ktorý sa nemýli s chybou ani s varovaním. Téma Základná sa nemení.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` `[vzhľad]` **Živá nemýli farbou** (DEV-643). Nezávislá previerka všetkých obrazoviek kokpitu našla tri
  dvojice, ktoré sa čítali ako jedno: oranžový dátum nad žltým varovaním, ružová verzia vedľa červenej chyby a fialový
  názov vedľa fialového odkazu. Vlastný odtieň má teraz len názov (modrá), verzia (fialovo-ružová) a odkaz (fialová
  značky) — každý aspoň 35° od ostatných aj od farieb stavov, čo stráži skúška; dátum, číslo, kód a nadpis vynikajú
  výraznejšou neutrálnou farbou. Pásy stavov sú jemnejšie, aby drobný sivý text v nich ostal čitateľný (4,1–4,5 : 1).
  Základná sa nemení.

## v0.47.0
Pre Manažéra: Aplikácia môže ľuďom ponúknuť popri svetlom a tmavom režime aj farebnú tému — Základnú s doterajšími farbami alebo Živú s výraznejšími farbami textu a stavov. Prepínač vpravo hore už hovorí o režime, nie o téme.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **Téma farieb popri svetlom a tmavom režime.** `THEMES`, `themeOf`, `applyTheme` (téma ide na stránku ako
  `data-theme` na `<html>`) a `ThemePicker` — výber v hornej lište vedľa `ThemeToggle` (`compact`) aj v „Moje konto“
  (`MyAccountPanel` dostal `theme` a `onThemeChange`). Prvé dve témy: **Základná** (doterajšie farby, predvolená — kto nič
  nevyberie, nič sa mu nezmení) a **Živá** (každý druh textu vlastnou farbou, výraznejšie stavy, ako v Claude Code), obe
  vo svetlej aj tmavej podobe. Nová téma neskôr je jeden balík farieb v `tokens.css` a jeden riadok v `themes.ts` —
  DEV-642.
- `[nové]` **Farba textu podľa úlohy.** Triedy `text-role-name`, `-version`, `-time`, `-code`, `-number`, `-heading`,
  `-link`: v Základnej majú farbu, akú to miesto malo (premenná úlohy tam nie je, platí záložná), v Živej každá svoj
  odtieň mimo farieb stavov. Hlavička tabuľky, verzia v logu, Aktualizácie, Relácie, Používatelia a nadpisy sekcií ich
  už používajú — v Základnej vyzerajú rovnako.
- `[vzhľad]` **Svetlé a tmavé sú režim, nie téma.** Prepínač vpravo hore hovorí „Prepnúť na tmavý režim“ / „Svetlý
  režim“ (aj po anglicky a maďarsky); slovo téma patrí výberu farieb.

## v0.46.0
Pre Manažéra: Knižnica má hotové tlačidlá na úpravu a vymazanie v riadku tabuľky — ceruzku a kôš, ktorý pri nabehnutí myšou sčervenie; Používatelia ich už používajú a čítačka obrazovky ich pomenuje.
Mení správanie: áno
Aplikácia doplní: rovnaké tlačidlá úpravy a vymazania vo vlastných tabuľkách

- `[nové]` **Úprava a mazanie v riadku tabuľky sú hotové tlačidlá.** `RowEditButton` (ceruzka) a `RowDeleteButton`
  (kôš, pri nabehnutí myšou červený) vyzerajú presne ako v Používateľoch, ktoré ich odteraz používajú tiež. Popis pri
  nabehnutí myšou aj meno pre čítačku obrazovky je „Upraviť“ / „Vymazať“ v jazyku aplikácie; `label` ho môže spresniť
  („Vymazať modul“), `title` povie dôvod pri zašednutom tlačidle. Každá aplikácia nimi kreslí úpravu a mazanie
  v tabuľkách — ostatné akcie riadku ostávajú krátkym textom. Používatelia vyzerajú rovnako, ich ikony majú navyše meno
  pre čítačku obrazovky — DEV-641.

## v0.45.1
Pre Manažéra: Na telefóne sú polia formulárov v Mojom konte, pri úprave používateľa a v nastaveniach agentov pod sebou, nie vedľa seba, a oko pri hesle už nezakryje pole.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` `[vzhľad]` **Formulár kitu stojí na telefóne v jednom stĺpci.** Polia hesla v „Moje konto“ boli na
  telefóne tri vedľa seba a „oko“ hesla zakrylo stred úzkeho poľa; rovnako meno a priezvisko vo formulári
  používateľa, v „Moje konto“ a dvojice polí v nastaveniach agentov. Vedľa seba sú až od väčšej obrazovky (`sm:`);
  stráž v skúškach nepustí stĺpce bez základu pre telefón — DEV-563.

## v0.45.0
Pre Manažéra: Položka ponuky môže pri nabehnutí myšou jednou vetou povedať, na čo slúži; vetu dodá aplikácia. Bez nej sa nič nemení.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Položka ponuky povie, na čo slúži.** `NavItem` prijíma `hint` — jednu vetu o účele položky. Pri
  nabehnutí myšou sa ukáže za jej názvom („Projektant — Navrhne s tebou nový projekt…“), na celom riadku aj na názve,
  a aj v zúženej ponuke. Zašednutá položka ďalej hovorí, prečo je zašednutá (`disabledTitle`). Bez `hint` sa nič
  nemení — DEV-563.

## v0.44.1
Pre Manažéra: Vnútorná oprava pamäte polohy okna pri spustení z NEX Managera: okno sa nepresunie dvakrát, ani keď pamäť zapne šablóna aj aplikácia. Ľudia nič nové neuvidia.
Mení správanie: nie
Aplikácia doplní: nič

- `[oprava]` **Pamäť okna sa zapne raz, aj keď ju zapnú dvaja.** `rememberLaunchWindow` v tom istom okne
  druhýkrát nič nezapína: vráti to isté zastavenie, okno nepresúva znova a nepočúva dvakrát. Rám šablóny aplikácií
  (nex-app-kit) ju odteraz zapína každej aplikácii spúšťanej z NEX Managera a aplikácia ju môže volať aj sama
  (NEX Inbox) — DEV-341.

## v0.44.0
Pre Manažéra: Knižnica pozná záložku Nastavení Sprievodca, v ktorej správca vidí, ako ľuďom pomáha Sprievodca aplikácie. Záložka sa ukáže, až keď ju aplikácia zapne; obsah dodá šablóna aplikácií.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Záložka Nastavení „Sprievodca“** (`SettingsTabId` `guide`): správca v nej vidí, ako funguje Sprievodca
  aplikácie — koľko cieľov ľudia dokončili, kde vedenie prerušili, čo chýba v katalógu krokov, ich hodnotenia a
  nápady. Názov je kitu, v jazyku človeka: „Sprievodca“, „Kalauz“, „Guide“; aplikácia ho môže pomenovať po svojom.
  Obsah záložky dáva šablóna aplikácií nex-app-kit (DEV-535).

## v0.43.0
Pre Manažéra: Knižnica pozná záložku Nastavení Kontá webu pre aplikáciu s webom: žiadosti o registráciu, ktoré schvaľuje správca, a vypnuté či zapnuté kontá. Záložka sa ukáže, až keď ju aplikácia zapne; obsah dodá šablóna aplikácií.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Záložka „Kontá webu“ v Nastaveniach.** `SettingsShell` pozná záložku `web` — kontá webu aplikácie
  (žiadosti o registráciu, ktoré schvaľuje správca, a kontá vypnuté či zapnuté). Názov je kitu, v jazyku človeka:
  „Kontá webu“, „Webes fiókok“, „Web accounts“; aplikácia ho môže pomenovať po svojom. Obsah záložky dáva šablóna
  aplikácií nex-app-kit pre aplikáciu s webom (DEV-523).

## v0.42.1
Pre Manažéra: Vnútorná oprava: potvrdenie „✓ Uložené“ vpravo hore už neprekáža skúškam aplikácie a čítačka obrazovky ho počuje ďalej. Ľudia nič nové neuvidia.
Mení správanie: nie
Aplikácia doplní: nič

- `[oprava]` **Potvrdenie „✓ Uložené“ neberie aplikácii jej „status“.** Miesto pre potvrdenie vpravo hore bolo na
  stránke stále, s rolou „status“, a skúšky aplikácie, ktoré hľadajú svoj jediný „status“ (napríklad pruh skúšobnej
  inštalácie), našli dva — chytili to skúšky šablóny nex-app-kit pri povýšení. Miesto ostáva, aby potvrdenie počula
  čítačka obrazovky, ale už bez roly (DEV-520).

## v0.42.0
Pre Manažéra: Formuláre ukladajú všade rovnako: Zrušiť a Uložiť sú aktívne, len keď sa niečo zmenilo, a uloženie ohlási zelené „✓ Uložené“ vpravo hore, ktoré samo zmizne. Tak už ukladajú Systémové nastavenia, Agenti, Moje konto a Používatelia.
Mení správanie: áno
Aplikácia doplní: rovnaký spôsob ukladania vo vlastných formulároch namiesto vlastnej lišty a vlastného nápisu Uložené

- `[nové]` **Každý formulár ukladá rovnako: `SaveBar`, `announceSaved`, `hasChanges`.** `SaveBar` je riadok pod
  formulárom: Zrušiť a Uložiť, obe aktívne len vtedy, keď sa vo formulári niečo zmenilo (`hasChanges(uložené,
  rozpísané)`); Zrušiť zahodí zmeny a formulár ukáže, čo je uložené — v okne ho zavrie (`inDialog`, vtedy je aktívne
  vždy). Pri tlačidle sa „Uložené“ už nepíše: `announceSaved()` ukáže „✓ Uložené“ zelenou vpravo hore a samo zmizne
  (`SAVED_NOTICE_MS`, 3 s); `AppShell` mu dáva miesto, takže ho má každá aplikácia na ráme. Doteraz si každá aplikácia
  stavala lištu sama — NEX HelpDesk 26.11.2026 ukazoval „Uložené.“ pri tlačidle aj po zmene, ktorá uložená nebola
  (DEV-520).
- `[vzhľad]` **Formuláre kitu po novom.** Systémové nastavenia a Agenti majú pri každom riadku Zrušiť a Uložiť len pri
  zmene a tlačidlo už nikdy nehovorí „Uložené“; Moje konto má `SaveBar` namiesto zeleného pruhu „Údaje boli uložené.“;
  úprava človeka v Používateľoch sa uloží, len keď sa niečo zmenilo. Uloženie ohlási „✓ Uložené“ vpravo hore. Po
  povýšení treba pozrieť formuláre aplikácie vo Vizuáli: vlastnú lištu formulára nahradí `SaveBar` a vlastný text
  „Uložené“ `announceSaved()`.

## v0.41.2
Pre Manažéra: Výber z ponuky v tabuľke už na telefóne nesiaha za okraj obrazovky.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` **Výber na telefóne nepresahuje obrazovku ani v tabuľke.** Strop podľa miesta z v0.41.1 v bunke tabuľky
  nezaberie — výber sa tam zúži, len keď má šírku v percentách (kontrola rozloženia kokpitu na šírke 375 px,
  26.11.2026: tabuľka s výberom siahala do 497 px). Výber preto na telefóne vyplní svoje miesto ako pred v0.41.0 a od
  šírky tabletu je široký ako jeho možnosti, najviac rozumný stĺpec (DEV-518).

## v0.41.1
Pre Manažéra: Výber s dlhými možnosťami už na telefóne nesiaha za okraj obrazovky.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` **Výber na telefóne nepresahuje obrazovku.** Výber je taký široký ako jeho najdlhšia možnosť a pod ňu sa
  nezúži; od v0.41.0 tak výber s dlhými možnosťami siahal na telefóne za okraj obrazovky (kontrola rozloženia kokpitu na
  šírke 375 px, 26.11.2026). Teraz ho na telefóne obmedzí jeho miesto a od šírky tabletu rozumný stĺpec. Šírka, ktorú
  aplikácia dá poľu len pre väčšiu obrazovku (`sm:w-64`), tiež platí a kit vtedy svoju nepridá (DEV-518).

## v0.41.0
Pre Manažéra: Polia formulárov majú šírku podľa údaja — čas je úzky, dátum a číslo o niečo širšie, bežné pole najviac rozumnej šírky — a už sa neroztiahnu cez celú obrazovku.
Mení správanie: áno
Aplikácia doplní: širšie pole tam, kde sa píše dlhý text, napríklad adresa

- `[vzhľad]` **Pole a výber majú šírku podľa údaja, nie celú obrazovku.** `Input` a `Select` už nemajú v základe
  `w-full`: čas je úzky, dátum, číslo a telefón o niečo širšie, bežné pole vyplní svoj stĺpec najviac do rozumnej šírky
  a výber je taký široký ako jeho možnosti. Vlastnosť `width` (`xs`, `sm`, `md`, `lg`, `full`, `auto`) dá poľu inú
  šírku — `full` pre dlhý text; šírka v `className` aplikácie platí a kit vtedy svoju nepridá. Doteraz sa každé pole
  roztiahlo na celé svoje miesto — v NEX HelpDesk 26.11.2026 siahal čas „08:00“ cez celú obrazovku a druhý čas bol za
  jej okrajom (DEV-518). Po povýšení treba pozrieť formuláre aplikácie vo Vizuáli: pole, ktoré má byť široké (dlhý
  text, adresa), dostane `width="full"`.

## v0.40.0
Pre Manažéra: Prehliadač už sám nevloží uložené heslo do formulára používateľa, takže uloženie zmeny mena nezlyhá na hesle, ktoré nikto nepísal. Nové heslo a jeho zopakovanie v Mojom konte majú oko na ukázanie práve písaného hesla.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **`PasswordInput` — pole hesla, ktoré prehliadač sám nevyplní, voliteľne s okom.** Oko ukáže práve písané
  heslo a znovu ho skryje; uložené heslo sa zobraziť nedá, preto tam, kde sa nič písať nemá, oko nie je (DEV-439).
- `[oprava]` **Pole hesla vo formulári človeka prehliadač sám nevyplní.** V Orthodox Hermenia správca menil v
  Používateľoch svoje meno, prehliadač mu do prázdneho poľa hesla vložil uložené heslo a uloženie zlyhalo ako zmena
  vlastného hesla, ktorú nepísal.
- `[nové]` **`UsersPanel` pozná prihláseného (`currentUserId`) a koho nemožno vymazať (`mayDelete`).** Vo vlastnom riadku
  sa neponúka vymazanie ani deaktivácia (server oboje odmietne) a heslo vo vlastnom účte má oko; riadok, pre ktorý
  `mayDelete` vráti `false`, vymazanie neponúka vôbec. Bez týchto volieb je panel ako doteraz.
- `[nové]` **`MyAccountPanel` s `askCurrentPassword: false` sa nepýta na súčasné heslo** — pre aplikáciu, ktorej server
  mení heslo prihláseného bez neho (šablóna nex-app-kit). Nové heslo aj jeho zopakovanie majú oko pre každého. Bez voľby
  sa pýta ako doteraz (kokpit, NEX Manager).

## v0.39.1
Pre Manažéra: Správca uloží v Používateľoch aj človeka, ktorý nemá e-mail, napríklad mu zmení jazyk; kto e-mail má, má ho povinný ďalej.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` **Správca uloží človeka, ktorý nemá e-mail.** Človek bez e-mailu (založený skôr, než bol povinný, alebo
  NEX Managerom) mal v Používateľoch „Uložiť“ zašednuté, kým mu správca e-mail nedoplnil — nezmenil mu ani jazyk.
  Pri úprave takého človeka e-mail povinný nie je (pole nemá hviezdičku); kto e-mail má, má ho povinný ďalej, a nový
  človek ho potrebuje ako doteraz. Server šablóny to prijme od nex-app-kit v0.16.3 (DEV-422).

## v0.39.0
Pre Manažéra: V aplikácii s viacerými jazykmi môže správca v Používateľoch vidieť a meniť jazyk každého človeka. Aplikácia s jedným jazykom sa nemení.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **Správca vidí a mení jazyk každého človeka.** `UsersPanel` s voľbou `languages` (jazyky aplikácie, hlavný prvý)
  ukáže pri každom človeku jeho jazyk menom, akým ho píšu jeho hovoriaci (ako Moje konto), a formulár človeka ponúkne
  jeho zmenu; `defaultLanguage` je jazyk inštalácie pre človeka, ktorý si jazyk nevybral. Formulár hlási `language`
  len keď ho správca zmenil — človek, ktorý si jazyk nevybral, tak ďalej nasleduje jazyk inštalácie. `UserRead.language`,
  `personLanguage`, `languageToReport`. Aplikácia s jedným jazykom sa nemení (DEV-415).

## v0.38.0
Pre Manažéra: Všetky texty knižnice — prihlásenie, ponuka, Nastavenia, Moje konto a ďalšie — majú aj anglický preklad, takže aplikácia môže ponúknuť angličtinu; dátumy v nej píše po európsky. Aplikácia bez angličtiny sa nemení.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **Angličtina ako tretí jazyk knižnice.** Každý text knižnice (prihlásenie, ľavý panel, Nastavenia, Moje konto,
  Používatelia, Relácie, Agenti, Aktualizácie) má aj anglický katalóg (`src/locales/en.ts`); `LANGUAGES` ponúka
  slovenčinu, maďarčinu a angličtinu. Dátumy a čísla v angličtine píše knižnica po európsky (`en-GB` — deň pred mesiacom,
  24-hodinový čas). Aplikácia, ktorá angličtinu neponúka, sa nemení (DEV-397).

## v0.37.0
Pre Manažéra: Aplikácia povie serveru jazyk človeka pri každej požiadavke, aj pri prihlásení, takže hlášky servera prídu v jeho jazyku.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **Server odpovedá v jazyku používateľa.** Klient API (`createApiClient`) pri každej požiadavke povie serveru
  jazyk, ktorý aplikácia povedala knižnici (`Accept-Language`) — aj pri prihlásení, keď server ešte nevie, kto sa pýta.
  Server šablóny podľa neho píše svoje hlášky (DEV-393 → šablóna aplikácií). `currentLanguage()` vráti ten istý jazyk
  kódu mimo Reactu.

## v0.36.0
Pre Manažéra: Všetky texty knižnice sú po slovensky aj po maďarsky a človek si v Mojom konte zvolí jazyk, keď mu ho aplikácia ponúkne; dátumy a počty sa píšu podľa jazyka. Neúspešná požiadavka či prihlásenie už nehlási anglickú vetu.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **Každý text knižnice v jazyku používateľa — slovenčina a maďarčina.** Texty obrazoviek (Používatelia, Moje
  konto, Relácie, Agenti, Systémové nastavenia, prihlásenie, Aktualizácie, bočný panel a ďalšie) sú v katalógoch jazykov
  (`src/locales`); aplikácia povie knižnici jazyk používateľa cez `<I18nProvider language=…>` a môže do tých istých
  katalógov pridať vlastné texty (`messages`, `useT`). Dátumy sa píšu podľa jazyka, počty majú správne množné číslo.
  V „Moje konto“ si používateľ zvolí jazyk, keď mu ho aplikácia ponúkne (`languages`, `onLanguageChange`). Bez poskytovateľa
  jazyka hovorí knižnica po slovensky ako doteraz. Stráž `test/no-text-outside-catalogs.test.mjs` nepustí text napísaný
  natvrdo do súčasti a chýbajúci preklad sa neskompiluje (DEV-393 — viacjazyčné aplikácie, jazyk si volí každý
  používateľ; Manažér na smer: „Súhlasím“).
- `[oprava]` Neúspešná požiadavka a neúspešné prihlásenie už nehlásia anglické „Request failed“ / „Login failed“, ale
  vetu v jazyku používateľa.

## v0.35.0
Pre Manažéra: Stránka Aktualizácie môže zabrať celú plochu vedľa ponuky, keď o to aplikácia požiada. Bez toho sa nič nemení.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Stránka Aktualizácie môže zabrať celú plochu vedľa menu** (`<ReleaseNotes width="full">`). Kokpit NEX Studio
  Visual využíva na každej stránke aspoň 90 % plochy (DEV-332; Director 09.11.2026: „chcel by som aby obrazovka bola
  využitá aspoň na 90%“). Bez prepínača sa nič nemení — predvolená šírka ostáva úzka na čítanie (DEV-251).

## v0.34.0
Pre Manažéra: Aplikácia s mnohými položkami v ľavom paneli môže požiadať o nižšie riadky, aby sa zmestili bez posúvania. Bez toho sa nič nemení.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Nižšie riadky v hustom bočnom paneli, keď o ne aplikácia požiada.** `<Sidebar dense compactRows>` dá
  riadkom ľavého panela 26 px namiesto 28 (`CompactRowsContext`, `useCompactRows`). Kokpit NEX Studio Visual má 22 položiek
  a na obrazovku 1280×800 sa bez posúvania zmestia len s nimi (DEV-318); Director 06.11.2026 k zníženiu riadkov kokpitu
  o 2 px: „Súhlasím“. Bez prepínača sa nič nemení — aplikácie na šablóne si nechávajú 28 px, panel, ktorý nie je hustý,
  35 px, a na dotykovej obrazovke má riadok stále aspoň 44 px.

## v0.33.0
Pre Manažéra: Moje konto ukáže aktuálne údaje aj po zmene na inej obrazovke, napríklad e-mail zmenený v Používateľoch, bez obnovenia stránky. Rovnako sa môžu obnoviť aj ostatné obrazovky aplikácie.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **Zmena na jednej obrazovke sa ukáže na všetkých** (`onServerChange(listener)`). Klient po každej úspešnej
  zmene na serveri (POST, PUT, PATCH, DELETE) oznámi jej cestu a metódu; spoločná kópia údajov zo servera (prihlásený
  človek, vybraný projekt, zoznam, ktorý načíta jedna obrazovka a mení iná) sa k tomu prihlási a obnoví sa sama — aj pre
  obrazovky, ktoré pribudnú neskôr. 05.11.2026 NEX Manager: správca si zmenil e-mail v Používateľoch a Moje konto
  ukazovalo starý, kým sa stránka neobnovila. (DEV-311)
- `[oprava]` **„Moje konto“ sleduje aktuálne údaje** (`<MyAccountPanel>`): keď sa človek zmení inde, polia ukážu nové
  údaje, nie tie, s ktorými sa panel prvý raz zobrazil.

## v0.32.0
Pre Manažéra: Keď server odmietne uloženie v Mojom konte alebo zmenu hesla, človek uvidí jeho dôvod, napríklad „Tento e-mail už používa iný používateľ.“, nie všeobecnú vetu o zlyhaní.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` **„Moje konto“ povie, prečo server odmietol** (`<MyAccountPanel>`). Keď server uloženie údajov alebo zmenu
  hesla odmietne vlastnou vetou („Tento e-mail už používa iný používateľ.“, „Súčasné heslo je nesprávne.“), panel ju
  ukáže namiesto všeobecnej „Uloženie zlyhalo. Skús to znova.“ Bez vety servera (výpadok spojenia, chyba 500) ostáva
  všeobecná veta; pri hesle už nenavádza „skontroluj súčasné heslo“, keď dôvod nepozná. Rovnako skúška Telegramu.
- `[nové]` `refusalSentence(err)` — veta, ktorou server odmietol požiadavku (`ApiError` s `{detail: "…"}` alebo
  vetou vnútri objektu), inak `""`. `accountRefusal(err)` a `passwordRefusal(err)` — čo z nej povie panel.

## v0.31.0
Pre Manažéra: Formulár hesla už nepíše „min. 1 znakov“, keď aplikácia žiada len neprázdne heslo.
Mení správanie: áno
Aplikácia doplní: nič

- `[oprava]` **Heslo bez vymyslenej najmenšej dĺžky** (`<MyAccountPanel>`, `<UserForm>`). Keď aplikácia žiada len
  neprázdne heslo (`passwordMinLength` 1), formulár nepíše „min. 1 znakov“; aplikácia s vlastnou najmenšou dĺžkou ju
  ukazuje ako doteraz. Pravidlo Directora: dĺžku hesla nástroj neobmedzuje, odmietne nanajvýš prázdne heslo (DEV-296).

## v0.30.0
Pre Manažéra: Aplikácia môže pridať vlastné tlačidlo do riadku človeka v Používateľoch, napríklad prístupy z NEX Managera, a pri systémovom nastavení ponúknuť výber z ponuky namiesto písania. Bez toho sa nič nemení.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Tlačidlo aplikácie v riadku človeka** (`<UsersPanel rowActions={(user) => …}>`). Aplikácia pridá k človeku
  vlastné tlačidlo — prvé v stĺpci Akcie, aj pre toho, kto ľudí spravovať nesmie (čo mu ukáže, rozhodne aplikácia).
  NEX Manager tak otvorí okno „Prístupy“ (skupiny, aplikácie a história človeka) priamo v Nastaveniach → Používatelia
  a ľudia nemusia mať druhú obrazovku (DEV-293). Bez `rowActions` ostáva panel, ako bol.

- `[nové]` **Systémové nastavenie s výberom z ponuky aplikácie** (`SystemSettingRead.choices`, `<SystemSettingsPanel>`).
  Keď aplikácia pri nastavení pošle ponuku (napríklad skupiny z NEX Managera), editor je výber z nej; uložená hodnota,
  ktorá v ponuke už nie je, ostane viditeľná ako „(nie je v ponuke)“. Prázdna ponuka = aplikácia ju teraz nevie
  načítať — panel to povie a nastavenie sa zatiaľ nedá zmeniť (DEV-257).

## v0.28.0
Pre Manažéra: Záložka Relácie začína vetou „Kto je prihlásený a odkedy.“ namiesto odborného textu a zmenené systémové nastavenie povie, kto ho zmenil a kedy.
Mení správanie: áno
Aplikácia doplní: vetu, čo u nej znamená zrušenie relácie

- `[nové]` **Relácie povedia, čo znamená zrušenie** (`<SessionsPanel description="…">`). Predvolená veta je „Kto je
  prihlásený a odkedy.“ namiesto „Kotvy životného cyklu JWT…“ — žargón, ktorý navyše nesedel pre aplikácie s reláciou
  v databáze. Aplikácia dopíše, čo zrušenie relácie u nej robí (DEV-252).
- `[oprava]` **Zmenené systémové nastavenie** povie „Zmenené — meno · čas“ namiesto „Uložený override“
  (`<SystemSettingsPanel>`) (DEV-252).

## v0.27.0
Pre Manažéra: Záložka Relácie neukazuje technický stĺpec s číslom verzie prihlásenia, keď ho aplikácia nemá.
Mení správanie: áno
Aplikácia doplní: nič

- `[nové]` **Relácie bez stĺpca „tv“** (`<SessionsPanel>`, `UserSessionRead.token_version` voliteľné). Aplikácie na
  šablóne nex-app-kit držia relácie v databáze a číslo verzie tokenu nemajú; stĺpec sa ukáže, len keď ho relácie
  nesú. Kokpit ho má ďalej (DEV-252).

## v0.26.1
Pre Manažéra: Používatelia ukazujú rolu menom, napríklad Správca, a Systémové nastavenia začínajú vetou pre človeka namiesto odborného textu. Stránka Aktualizácie stojí vľavo ako ostatné stránky.
Mení správanie: áno
Aplikácia doplní: kontrolu vzhľadu stránky Aktualizácie

- `[oprava]` **Zoznam používateľov ukazuje rolu menom** (`<UsersPanel>`) — „Správca“ podľa `roleOptions`, nie kód „admin“
  strojovým písmom. Rola, ktorú aplikácia nepomenovala, ostáva, ako je (DEV-251).
- `[oprava]` **Systémové nastavenia začínajú vetou pre človeka** (`<SystemSettingsPanel>`): „Nastavenia, ktoré sa menia
  za behu aplikácie. Zmena platí najneskôr do 30 sekúnd.“ namiesto „Runtime-mutable … (interná cache TTL)“; bez práva
  na úpravu „Len na čítanie — meniť ich môže správca.“ (DEV-251).
- `[vzhľad]` **Aktualizácie stoja vľavo** ako každá iná stránka (DEV-244), v šírke na čítanie (`<ReleaseNotes>`). Po
  povýšení pozri stránku Aktualizácie (DEV-251).

## v0.26.0
Pre Manažéra: Aplikácia, ktorá nič neposiela na Telegram, môže z Môjho konta skryť pole Telegram. Doterajšie aplikácie sa nemenia.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **„Moje konto“ bez poľa Telegram** (`<MyAccountPanel telegram={false}>`). Pre aplikáciu, ktorá na Telegram
  nič neposiela: pole aj tlačidlo testu sa nezobrazia a uloženie profilu vráti uložené chat_id nezmenené. Predvolene
  ostáva pole tak, ako ho má kokpit; doterajšie aplikácie sa nemenia. Používa ho šablóna aplikácií nex-app-kit
  (DEV-251).

## v0.25.0
Pre Manažéra: Čísla, dátumy a stavy v tabuľkách sa už nelámu do dvoch riadkov a dlhý názov položky ponuky skončí tromi bodkami, celý sa ukáže v bubline. Aplikácia môže každému človeku zapamätať šírku ľavého panela a stránkam so zoznamom dať celú šírku obrazovky.
Mení správanie: áno
Aplikácia doplní: zalomenie stĺpcov s dlhým textom, aby sa tabuľky nerozšírili

- `[vzhľad]` **Čísla, dátumy a stavy sa nelámu do dvoch riadkov** (`<DataTable>`, `<StatusBadge>`, `<Badge>`). Hlavičky
  aj hodnoty tabuľky ostávajú v jednom riadku; zalomiť sa smie len stĺpec s dlhým textom, ktorý aplikácia označí
  `wrap: true` (napríklad názov s popisom). Odznak stavu a odznak sa nelámu nikdy. Po povýšení pozri vo Vizuáli
  tabuľky: stĺpec s dlhým textom bez `wrap` by tabuľku rozšíril (DEV-242).
- `[vzhľad]` `[nové]` **Položka menu je vždy v jednom riadku** (`<NavItem>`). Dlhý názov skončí tromi bodkami a celý
  ho ukáže bublina. Nová vlastnosť `count` ukáže počet „(3)“ vedľa názvu tak, že ostane viditeľný aj pri skrátenom
  názve — počet už nepatrí do textu názvu (DEV-242).
- `[nové]` **Šírku bočného panela si pamätá každý používateľ** (`<Sidebar rememberWidthFor={…}>`). Aplikácia pošle,
  čím sa prihlásený používateľ líši (id, e-mail); ťahadlo potom funguje a šírku, ktorú si nastaví, si panel zapamätá
  pre neho v tomto prehliadači. Na inom počítači začne s predvolenou šírkou. Aplikácia, ktorá si šírku drží sama
  (`width` + `onWidthChange`, napríklad na serveri ako NEX Studio), sa nemení (DEV-243).
- `[nové]` **Rám stránky na celú šírku obrazovky** (`<Page title subtitle actions width>`). Stránka so zoznamom,
  tabuľkou či prehľadom využije celú šírku (predvolené); úzka (`width="narrow"`) je len stránka s formulárom alebo textom
  na čítanie. Nesie aj riadok s nadpisom, podnadpisom a tlačidlami — vlastný strop šírky (`mx-auto max-w-6xl`) ani
  vlastnú hlavičku stránky si aplikácia už nerobí (DEV-244).

## v0.24.0
Pre Manažéra: Text v karte sa už nelepí na jej okraj — karta má vlastný vnútorný odstup.
Mení správanie: áno
Aplikácia doplní: kontrolu kariet, ktoré si odstup dávali samy, aby ho nemali dvakrát

- `[vzhľad]` **Karta má vlastný vnútorný odstup** (`<Card>`). Text v karte sa už nelepí na jej okraj: karta bez
  triedy odstupu dostane predvolený odstup `p-5` (ako schválený vzhľad Author Asistenta). Vlastný odstup pri použití
  (`p-4`, `p-[18px]`) predvolený nahradí; karta okolo tabuľky od okraja po okraj dá `p-0`. Po povýšení treba vo
  Vizuáli pozrieť karty, ktoré si odstup doteraz dávali vnútri samy — mohli by mať odstup dvakrát (DEV-240).

## v0.23.0
Pre Manažéra: Okno aplikácie spustenej z NEX Managera sa otvorí tam, kde ho človek nechal, v tej istej veľkosti.
Mení správanie: áno
Aplikácia doplní: zapnutie pamäte okna pri štarte aplikácie

- `[nové]` **Okno spustené z NEX Managera sa otvorí tam, kde ste ho nechali** (`rememberLaunchWindow()`) — to isté ako
  v0.19.1 (opravná verzia z v0.19.0 pre aplikácie na v0.19.x), aby sa pri povýšení na novšiu verziu nestratilo.
  Aplikácia ju zavolá raz pri štarte (DEV-142).

## v0.22.0
Pre Manažéra: Bodka pri položke ponuky môže byť okrem oranžovej aj červená, keď je niečo pokazené. Bez toho ostáva oranžová.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Červená bodka pri záložke** (`<NavItem badge badgeTone="danger">`). Bodka pri záložke môže byť okrem
  oranžovej („niečo čaká na teba“) aj červená, keď je niečo pokazené — napríklad zlyhané kontroly. Bez `badgeTone`
  ostáva oranžová ako doteraz.

## v0.21.0
Pre Manažéra: Aplikácia môže mať hustejší ľavý panel s nižšími riadkami a panel, ktorého šírku si človek nastaví potiahnutím okraja. Bez toho sa nič nemení.
Mení správanie: nie
Aplikácia doplní: nič

- `[nové]` **Hustý bočný panel** (`<Sidebar dense>`). Záložky majú 28 px namiesto 35 px a blok s logom je nižší:
  menší štvorec, názov a verzia sú v jednom riadku a celé sú v bublinke. Pätička je v jednom riadku a zmestí sa
  tak viac záložiek bez posúvania. Na dotykovej obrazovke ostáva každý riadok aspoň 44 px. Bez `dense` sa nemení nič.
- `[nové]` **Šírka bočného panela sa dá meniť ťahadlom** (`<Sidebar width onWidthChange minWidth maxWidth
  defaultWidth>`). Pravý okraj panela sa dá potiahnuť myšou alebo prstom a posunúť šípkami (Home/End = najužší a
  najširší). Dvojklik vráti predvolenú šírku a hranice platia vždy. Aplikácia dostane šírku raz, po skončení zmeny,
  a uloží si ju, kam chce. Len na širokej obrazovke a nie v zbalenom paneli. Bez `onWidthChange` ostáva panel
  pevný a široký 14rem.
- `[nové]` `ResizeHandle` — to isté ťahadlo pre ľubovoľný panel aplikácie (napr. pravý stĺpec). Je to `separator`
  s `aria-valuenow`, takže čítačka povie šírku.
- `[nové]` `SectionDivider` — tenká čiara medzi skupinami záložiek tam, kde skupina nepotrebuje nadpis.
- `[nové]` `UserCard` má slot `actions` pre malé ovládacie prvky aplikácie vedľa tlačidla Odhlásiť (napr. prepínač
  prítomnosti), takže pätička ostane v jednom riadku.

## v0.20.0
Pre Manažéra: Aplikácia sa dá používať na mobile a tablete: ľavý panel sa schová za tlačidlo Ponuka a obsah dostane celú šírku, tlačidlá a polia sa dajú trafiť prstom a široké tabuľky sa posúvajú do strany. Na počítači sa nemení nič.
Mení správanie: áno
Aplikácia doplní: rozbalený obsah vlastného ľavého panela v ponuke na mobile, ak si ho aplikácia kreslí sama

- `[vzhľad]` **Aplikácia sa dá používať na mobile a tablete.** Pod šírkou 1024 px (mobil, tablet na výšku)
  sa bočný panel schová za tlačidlo „Ponuka“ na začiatku hornej lišty a obsah dostane celú šírku. Panel sa
  vysunie cez obsah. Zavrie sa klávesou Esc, ťuknutím vedľa neho alebo výberom položky v ponuke. Zatvorený je
  skrytý aj pre klávesnicu a čítačku obrazovky. V zásuvke je panel vždy rozbalený s popismi a tlačidlo
  „Zúžiť“ sa mení na „Zavrieť ponuku“. Na počítači sa nemení nič.
- `[vzhľad]` **Na dotykovej obrazovke sa dá trafiť prstom.** Kde je hlavným ukazovateľom prst (`pointer: coarse`),
  majú tlačidlá, polia, výbery, záložky a riadky so zaškrtávacím políčkom aspoň 44 px. S myšou sa nemení nič.
  Pravidlo je vo vrstve `base`, takže ho výnimka v aplikácii (napr. `min-h-0`) prebije.
- `[vzhľad]` Horná lišta (`Header`) má výšku najmenej 2,5 rem namiesto pevných 2,5 rem — na dotykovej obrazovke
  narastie s tlačidlami v nej.
- `[vzhľad]` Tabuľky `DataTable`, `UsersPanel` a `SessionsPanel` sa na úzkej obrazovke posúvajú do strany vo
  vlastnom rámčeku namiesto odrezania. Dátumy relácií sa nezalamujú a riadok filtrov používateľov sa zalomí.
- `[nové]` `useShell()` povie, či je obrazovka úzka (`narrow`), a ponúka `closeMenu()`. Aplikácia, ktorá v
  bočnom paneli kreslí vlastný obsah podľa svojho stavu zúženia, má v zásuvke kresliť rozbalený obsah:
  `const { narrow } = useShell(); const collapsed = myCollapsed && !narrow;` (vzor: NEX Studio
  `components/layout/Sidebar.tsx`). Exportované sú aj `useWideScreen()` a `WIDE_SCREEN_QUERY`.
- `[nové]` Záložky v `SettingsShell` sú označené ako záložky (`role="tablist"`/`"tab"`, `aria-selected`) a na
  úzkej obrazovke sa posúvajú vo vlastnom rámčeku. Tlačidlo „Nový používateľ“ hlási `aria-expanded`.

## v0.19.0
- `[oprava]` **Strojopisné písmo sa konečne aj dodáva.** `--font-mono` si pýtal JetBrains Mono a Fira
  Code od prvého vydania tokenov a **ani jedno sa nikdy nedodalo** — presne tá istá chyba, akú
  v0.18.0 opravila pri Interi, len o písmo nižšie. Každá plocha s kódom (terminál agenta, bloky kódu
  v Špecifikácii a Znalostnej báze, identifikátory požiadaviek, čipy verzií) sa preto vykresľovala
  tým, čo mal kto na počítači — na každom stroji inak. Knižnica teraz nesie JetBrains Mono ako
  variabilné woff2 (`latin` + `latin-ext`, ~76 kB), hosťované u nás. Aplikácia nemusí spraviť nič.
  SIL Open Font License.

## v0.18.1
- `[oprava]` **Brand: názov aplikácie sa už nezalomí.** Bol písaný veľkosťou `text-sm`, čiže rástol spolu
  so základnou veľkosťou textu aplikácie. Keď NEX Studio Visual zdvihlo `text-sm` zo 14 na 15 px,
  „NEX Studio Visual" prestal sadnúť na jeden riadok bočného panela, zalomil sa na dva a **posunul
  celú ponuku o ~15 px nadol** — až sa jej koniec schoval za rolovaciu lištu. Značka je pevná časť
  rámu a nemá sledovať veľkosť obsahového textu; je pripnutá na 14 px.

## v0.18.0
- `[oprava]` **Písmo Inter sa konečne aj dodáva.** `--font-sans` si Inter pýtal od prvého vydania
  tokenov, ale v postavenom CSS nebolo **ani jedno** pravidlo `@font-face` a žiadny súbor — aplikácie
  teda ticho padali na systémové písmo prehliadača. Na Linuxe to býva tenká UI fontina, ktorá pri
  malých veľkostiach a slovenskej diakritike vyzerá zle. Knižnica teraz nesie Inter ako variabilné
  woff2 (podmnožiny `latin` + `latin-ext`, spolu ~132 kB, sťahuje sa len to, čo text potrebuje),
  hosťované u nás — nie z CDN. Aplikácia nemusí spraviť nič, príde to cez `@import
  "nex-shared/tokens.css"`. SIL Open Font License.
- `[vzhľad]` **Potlačený text vo svetlom režime opravený na `#64748b`.** Doterajšia hodnota
  `#94a3b8` má na svetlom plátne kontrast **2,45 : 1** — pod normou AA pre bežný text. **Všetkých
  päť appiek** si ju nezávisle prepisovalo lokálnym `:root:not(.dark)` na presne tú istú hodnotu, čiže
  knižnica posielala chybu a každá aplikácia za ňu platila. Opravené pri zdroji (4,55 : 1), aplikácie môžu
  svoj lokálny prepis odstrániť.

## v0.17.0
- `[oprava]` **Zlúčené dve rozbehnuté vetvy.** Knižnica sa po v0.15.0 rozdvojila a nikdy nespojila:
  jedna vetva priniesla `MyAccountPanel` + tab `konto` (v0.15.1) a tlačidlo „Poslať test" pre
  Telegram (v0.15.2), druhá changelog a novú paletu (v0.16.0). Ani jedna nemala to druhé, takže
  aplikácia na v0.15.x by povýšením na v0.16.0 **stratila „Moje konto"** — hoci changelog v0.16.0
  uvádza „bez zmeny API" (voči vlastnej línii pravdivo, voči v0.15.x nie). Táto verzia obsahuje
  obe línie naraz; povýšenie z ktorejkoľvek strany už nič neuberá.
- `[vzhľad]` **NavItem: pevná výška riadku 35 px.** Rozostup sa dovtedy nastavoval odsadením a
  výška z neho nikdy nevychádzala — emoji ikona sa vykresľuje vyššia než jej riadkový box a ťahala
  riadok so sebou (47 px pri `py-2`, 40 px pri `py-1.5`). Pevná výška + pevný rámček ikony 16×16 to
  ukotvia bez ohľadu na glyf. Pätnásť položiek zaberie ~555 px namiesto ~705 px, takže bočný panel
  prestal rolovať. Prevzaté z v0.15.3/v0.15.4.

## v0.16.0
- `[vzhľad]` **Nová paleta — schválený Vizuál dizajn.** Značkový akcent sa mení z indiga na **fialovú `#6d5efc`** (tlačidlá, odkazy, focus, verzný chip). Tmavý režim dostáva **hlbšie, teplejšie plochy** (plátno `#0e1116`, povrch `#161b22`, orámovanie `#2a323d`, text `#e6e9ee`) namiesto slate. Sémantické stavy zladené s dizajnom (info = tyrkysová `#22d3ee`). Svetlý režim ostáva svetlý, len s novým akcentom. Bez zmeny API — každý `var(--color-…)` konzument dostane nový vzhľad bez úpravy.

## v0.15.0
- `[vzhľad]` **AgentsPanel**: úrovne uvažovania sa zobrazujú po slovensky (Nízka / Stredná / Vysoká / Veľmi vysoká / Maximálna) namiesto surových hodnôt, panel prepísaný do ľudskej reči namiesto CLI žargónu (`--model`/`--effort`). Spätne kompatibilné — prop `efforts` bez zmeny, neznáme hodnoty ostávajú tak, ako sú.

## v0.14.0
- `[nové]` **UserForm**: pole Email je voliteľné cez `fieldSchema.email?` — chýbajúce/`true` = pôvodné správanie (zobrazené + povinné, byte-identické), `false` = skryté + nepovinné. Spätne kompatibilné (default nezmenený). Rieši aplikácie, kde používatelia nemajú email (prihlásenie menom), bez mŕtveho DB stĺpca.

## v0.13.0
- `[vzhľad]` **SystemSettingsPanel**: zobrazuje ľudský `label` ako názov nastavenia + `unit` ako pasívnu príponu za editorom, surový `key` sa zmenší na malý info riadok. Voliteľné `label?`/`unit?` — nastavenie bez nich sa renderuje presne ako predtým. Spätne kompatibilné. Umožňuje plne slovenské, ľudské obrazovky nastavení.

## v0.12.0
- `[nové]` Nové komponenty pre jednotné ICC admin obrazovky: **DataTable**, **StatusBadge**, **IconButton**, **FormGrid**, **FormField**. Čisto aditívne — aplikácia ich začne používať, keď chce.

---

## v0.6.0 – v0.11.0
Vydané **pred zavedením changelogu** (changelog doplnený 2026-07-21). Zmeny týchto verzií
sú dohľadateľné v git histórii: `git log --oneline v0.6.0..v0.11.0`. Od v0.12.0 sa každá
verzia dokumentuje vyššie.
