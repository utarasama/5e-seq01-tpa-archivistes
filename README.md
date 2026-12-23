# 5e-seq01-tpa-archivistes

TP de technologie 5e : enquêter sur 8 consoles de jeux, les classer sur une frise et trouver leurs lignées.

## Utiliser le TP en classe

Copiez `5e-seq01-tpa-archivistes.html` sur les PC ou sur le réseau, puis double-cliquez dessus. Il s'ouvre dans Edge et marche sans Internet.

- **Jouer** repart toujours de zéro. **Continuer** reprend une partie interrompue sur ce poste depuis moins de 2 heures.
- Le TP ne demande aucun nom. Seule la partie en cours est gardée sur le poste, et elle s'efface quand le TP est terminé.
- **Raccourci pour le professeur :** ajoutez `#mission-2`, `#mission-3`, `#mission-4` ou `#fin` à la fin de l'adresse pour ouvrir directement cet écran.

## Déroulé

1. **Enquêter :** trouver l'année et le support de chaque console dans sa fiche.
2. **Classer :** glisser les 8 consoles sur la frise.
3. **Regrouper :** former les lignées à cartouche et à disque, puis répondre à 3 questions.
4. **Mystère :** situer une console sans nom ni date grâce à 4 indices.

L'écran « TP terminé » propose un bonus : 6 vrai ou faux, puis 3 autres consoles mystères.

Après une erreur dans la mission 1, l'élève doit cliquer sur la ligne de la fiche qui donne la réponse avant de réessayer. Le TP ne joue aucun son.

## Modifier le TP

Les textes, dates, consignes et réponses sont dans `sources/consoles.js`. Après un changement, `python3 construire.py` refabrique le fichier HTML. Ne modifiez pas le fichier HTML directement : il serait écrasé.

## Dates et supports

L'année retenue est celle de la **première sortie mondiale**, comme dans les diapos de la classe entière. Vérifié le 23/12/2026.

| Console | Première sortie | Support | Source |
|---|---|---|---|
| Mega Drive | 29/10/1988, Japon | cartouche | [Wikipédia](https://en.wikipedia.org/wiki/Sega_Genesis) |
| Game Boy | 21/04/1989, Japon | cartouche | [Wikipédia](https://en.wikipedia.org/wiki/Game_Boy) |
| Super Nintendo | 21/11/1990, Japon | cartouche | [Wikipédia](https://en.wikipedia.org/wiki/16-bit_era) |
| Saturn (console mystère) | 22/11/1994, Japon | disque (CD-ROM) | [Wikipédia](https://en.wikipedia.org/wiki/Sega_Saturn) |
| Nintendo DS (bonus) | 21/11/2004, Amérique du Nord | cartouche (« carte de jeu ») | [Wikipédia](https://en.wikipedia.org/wiki/Nintendo_DS) |
| PlayStation 3 (bonus) | 11/11/2006, Japon | disque (Blu-ray) | [Wikipédia](https://en.wikipedia.org/wiki/PlayStation_3) |
| PlayStation Vita (bonus) | 17/12/2011, Japon | cartouche (« carte de jeu ») | [Wikipédia](https://en.wikipedia.org/wiki/PlayStation_Vita) |
| Dreamcast | 27/11/1998, Japon | disque (GD-ROM) | [Wikipédia](https://en.wikipedia.org/wiki/Sixth_generation_era) |
| PlayStation 2 | 04/03/2000, Japon | disque (DVD, CD) | [Wikipédia](https://en.wikipedia.org/wiki/Sixth_generation_era) |
| GameCube | 14/09/2001, Japon | disque | [Wikipédia](https://en.wikipedia.org/wiki/Sixth_generation_era) |
| Xbox 360 | 22/11/2005, Amérique du Nord | disque (DVD) | [Wikipédia](https://en.wikipedia.org/wiki/Seventh-generation_console) |
| Switch | 03/03/2017, mondiale | cartouche (« carte de jeu ») | [Super Mario Wiki](https://www.mariowiki.com/Nintendo_Switch) |

## Crédits

Photos : Evan-Amos, [Wikimedia Commons](https://commons.wikimedia.org/wiki/User:Evan-Amos), domaine public, sauf la Dreamcast ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), recadrée). Il reste à confirmer la licence des photos de la [Saturn](https://commons.wikimedia.org/wiki/File:Sega-Saturn-Console-Set-Mk1.png) et de la [Nintendo DS](https://commons.wikimedia.org/wiki/File:Nintendo-DS-Fat-Blue.jpg) : Commons limitait nos requêtes. Polices Lexend et Press Start 2P : licence SIL OFL, dans `sources/polices/`.
