# nanaqmi's sanctuary

Osobná stránka Silvie (nanaqmi): kresby, ručne robené šperky, minihry, polička s knihami a jeden hladný Mochi.

## Pridať šperk, oblečenie alebo kresbu

Otvor **Dielňu**: https://zacharko.github.io/nanaqmi/dielna.html. Funguje aj na mobile a kód netreba.

Dielňa potrebuje kľúč, ktorý vyrobí majiteľ repozitára:

1. Otvor [predvyplnený formulár](https://github.com/settings/personal-access-tokens/new?name=Dielna+nanaqmi&description=Pridavanie+obsahu+na+web&target_name=Zacharko&expires_in=366&contents=write).
2. Pri **Repository access** zvoľ **Only select repositories** a vyber iba `nanaqmi`.
3. Skontroluj, že jediné právo na zápis je **Contents: Read and write**, a klikni na **Generate token**.
4. Kľúč pošli súkromne a nikdy ho nedávaj do repozitára. Keď sa stratí, na GitHube ho zmaž a vyrob nový.

## Čo kde upraviť v kóde

| Chcem zmeniť | Súbor |
| --- | --- |
| Šperky, šatník, kresby, „Práve teraz“ | Dielňa (ukladá do `obsah/`) |
| Ostatné texty, kamošov, pesničky | `index.html` (hľadaj `KAMOŠ`, `PESNIČKY`, `ODKAZ`) |
| Farby bieleho a čierneho režimu | `style.css`, úplne hore |
| Požehnania, Mochiho vety, sezónu | `stranka.js` |
| Korálky a prívesky v skladačke | `nahrdelnik.js` |
| Obtiažnosť minihier | `hry.js` |
| Kaloňa v rohu: vety a ako často vykúka | `kalon.js` |

Keď zmeníš niektorý `.css` alebo `.js` súbor, zvýš v `index.html` číslo za `?v=`, aby prehliadače nenačítali starú verziu.

Texty sú v `index.html` dvakrát, po slovensky a po anglicky.

## Zdroje

- Siluety príveskov: Lorc a Delapouite, [game-icons.net](https://game-icons.net), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), upravené
- Písma Jacquard 24, Mansalva a Cormorant Garamond: SIL Open Font License
- Knihy sú voľné diela, texty zo [Standard Ebooks](https://standardebooks.org) a zo starého vydania Carmilly
- Kresby a šperky: © nanaqmi
