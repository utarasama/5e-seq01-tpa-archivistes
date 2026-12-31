# 5e-seq01-tpa-archivistes

TP de technologie 5e : enquêter sur 8 consoles de jeux, les classer sur une frise et trouver leurs lignées.

## Utiliser le TP en classe

Copiez **le dossier entier** sur les PC ou sur le réseau, puis double-cliquez sur `5e-seq01-tpa-archivistes.html`. Le TP s'ouvre dans Edge et marche sans Internet. Le fichier HTML seul ne suffit pas : il a besoin des dossiers `css`, `js`, `images` et `polices`.

- **Jouer** repart toujours de zéro. **Continuer** reprend une partie interrompue sur ce poste depuis moins de 2 heures.
- Le TP ne demande aucun nom. Seule la partie en cours est gardée sur le poste, et elle s'efface quand le TP est terminé.
- **Raccourci pour le professeur :** ajoutez `#mission-2`, `#mission-3`, `#mission-4`, `#mission-5` ou `#fin` à la fin de l'adresse pour ouvrir directement cet écran.

## Déroulé

1. **Enquêter :** trouver l'année et le support de chaque console dans sa fiche.
2. **Classer :** glisser les 8 consoles sur la frise.
3. **Regrouper :** former les lignées à cartouche et à disque, puis répondre à 6 questions sur les dates, la fonction et le principe.
4. **Restaurer :** retrouver la pièce qui manque dans 3 manettes (contact, résistance ou capteur de mouvement), faire le geste à la souris et regarder la réaction du héros. À chaque partie, 3 scènes sont tirées au hasard parmi 9, une par pièce. Se tromper ne coûte rien.
5. **Retenir :** placer les 4 mots-clés (famille, lignée, fonction technique, principe technique) sur leur définition.

L'écran « TP terminé » affiche la frise des deux lignées et les 4 mots-clés avec leur définition. Il propose une **mission spéciale** en 2 défis :

- **Vrai ou faux :** 6 phrases tirées dans un stock de 18. L'élève répond, puis prouve sa réponse en cliquant sur la bonne ligne d'une fiche (jusqu'à 4 lignes). Il a 3 cœurs, et une erreur en coûte un. Sans cœur, il rejoue avec 6 nouvelles phrases.
- **Consoles mystères :** 4 consoles sans nom ni date à situer, grâce à 4 indices chacune.

Après une erreur dans la mission 1, l'élève doit cliquer sur la ligne de la fiche qui donne la réponse avant de réessayer. Le TP ne joue aucun son.

## Modifier le TP

Modifiez les fichiers, enregistrez, puis rechargez la page. Il n'y a rien à installer ni à assembler.

| Pour changer | Fichier |
|---|---|
| Les consoles, leurs dates et les indices des consoles mystères | `js/consoles.js` |
| Les consignes des 5 missions | `js/textes.js` |
| Les phrases du vrai ou faux et leurs preuves | `js/phrases.js` |
| Une mission | `js/mission1.js` à `js/mission5.js` |
| Les 9 scènes de la mission 4 : fiche, phrases, réactions du héros | `js/scenes-contact.js`, `js/scenes-resistance.js`, `js/scenes-capteur.js` |
| Le héros en pixels et les outils communs des scènes | `js/scenes.js` |
| Les manettes ouvertes et les 3 pièces | `js/manettes.js` |
| Les 4 mots-clés et leurs définitions | `js/mission5.js` |
| L'écran des consoles mystères | `js/mysteres.js` |
| La mission spéciale, le nombre de cœurs | `js/bonus.js` |
| Le menu et l'écran de fin | `js/menu.js` |
| Les pop-ups | `js/fenetres.js` |
| Les dessins en pixels | `js/dessins.js` |
| Les couleurs et la mise en page | `css/` |

Les scripts sont chargés dans l'ordre par la page HTML, sans modules : Edge bloque les modules quand la page est ouverte d'un double-clic.

## Dates et supports

L'année retenue est celle de la **première sortie mondiale**, comme dans les diapos de la classe entière. Vérifié le 23/12/2026.

| Console | Première sortie | Support | Source |
|---|---|---|---|
| Mega Drive | 29/10/1988, Japon | cartouche | [Wikipédia](https://en.wikipedia.org/wiki/Sega_Genesis) |
| Game Boy | 21/04/1989, Japon | cartouche | [Wikipédia](https://en.wikipedia.org/wiki/Game_Boy) |
| Super Nintendo | 21/11/1990, Japon | cartouche | [Wikipédia](https://en.wikipedia.org/wiki/16-bit_era) |
| Saturn (mission spéciale) | 22/11/1994, Japon | disque (CD-ROM) | [Wikipédia](https://en.wikipedia.org/wiki/Sega_Saturn) |
| Nintendo DS (mission spéciale) | 21/11/2004, Amérique du Nord | cartouche (« carte de jeu ») | [Wikipédia](https://en.wikipedia.org/wiki/Nintendo_DS) |
| PlayStation 3 (mission spéciale) | 11/11/2006, Japon | disque (Blu-ray) | [Wikipédia](https://en.wikipedia.org/wiki/PlayStation_3) |
| PlayStation Vita (mission spéciale) | 17/12/2011, Japon | cartouche (« carte de jeu ») | [Wikipédia](https://en.wikipedia.org/wiki/PlayStation_Vita) |
| Dreamcast | 27/11/1998, Japon | disque (GD-ROM) | [Wikipédia](https://en.wikipedia.org/wiki/Sixth_generation_era) |
| PlayStation 2 | 04/03/2000, Japon | disque (DVD, CD) | [Wikipédia](https://en.wikipedia.org/wiki/Sixth_generation_era) |
| GameCube | 14/09/2001, Japon | disque | [Wikipédia](https://en.wikipedia.org/wiki/Sixth_generation_era) |
| Xbox 360 | 22/11/2005, Amérique du Nord | disque (DVD) | [Wikipédia](https://en.wikipedia.org/wiki/Seventh-generation_console) |
| Switch | 03/03/2017, mondiale | cartouche (« carte de jeu ») | [Super Mario Wiki](https://www.mariowiki.com/Nintendo_Switch) |

## Crédits

Photos : Evan-Amos, [Wikimedia Commons](https://commons.wikimedia.org/wiki/User:Evan-Amos), domaine public, sauf la Dreamcast ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), recadrée). Evan-Amos écrit sur sa [page Commons](https://commons.wikimedia.org/wiki/User:Evan-Amos) que ses photos sont dans le domaine public. Vérifié le 23/12/2026, y compris pour la [Saturn](https://commons.wikimedia.org/wiki/File:Sega-Saturn-Console-Set-Mk1.png) et la [Nintendo DS](https://commons.wikimedia.org/wiki/File:Nintendo-DS-Fat-Blue.png). Polices Lexend et Press Start 2P : licence SIL OFL, dans `polices/`.
