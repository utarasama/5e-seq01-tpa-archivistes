// Les 8 consoles, dans l'ordre (mélangé) des étagères.
// sortie : première sortie mondiale, même convention que les diapos de la classe entière.
// choix : les années proposées ; l'année d'arrivée en Europe sert de piège quand elle est différente.
// Dates et supports vérifiés sur Wikipédia (en) le 23/12/2026 ; liens dans le README.
const CONSOLES = [
  { id: "gamecube", nom: "GameCube", fabricant: "Nintendo (Japon)", sortie: "14 septembre 2001, au Japon", europe: "mai 2002",
    jeu: "On ouvre le couvercle et on pose le jeu. Il tourne.", annee: 2001, choix: [1998, 2001, 2002], support: "disque" },
  { id: "megadrive", nom: "Mega Drive", fabricant: "Sega (Japon)", sortie: "29 octobre 1988, au Japon", europe: "septembre 1990",
    jeu: "On enfonce le jeu dans la fente, sur le dessus.", annee: 1988, choix: [1986, 1988, 1990], support: "cartouche" },
  { id: "switch", nom: "Switch", fabricant: "Nintendo (Japon)", sortie: "3 mars 2017, dans le monde entier", europe: "le même jour",
    jeu: "On glisse le petit jeu dans la fente, en haut.", annee: 2017, choix: [2007, 2012, 2017], support: "cartouche" },
  { id: "dreamcast", nom: "Dreamcast", fabricant: "Sega (Japon)", sortie: "27 novembre 1998, au Japon", europe: "septembre 1999",
    jeu: "On ouvre le couvercle et on pose le jeu. Il tourne.", annee: 1998, choix: [1989, 1998, 1999], support: "disque" },
  { id: "xbox360", nom: "Xbox 360", fabricant: "Microsoft (États-Unis)", sortie: "22 novembre 2005, en Amérique du Nord", europe: "décembre 2005",
    jeu: "Un tiroir sort. On y pose le jeu. Il tourne.", annee: 2005, choix: [2000, 2005, 2015], support: "disque" },
  { id: "gameboy", nom: "Game Boy", fabricant: "Nintendo (Japon)", sortie: "21 avril 1989, au Japon", europe: "septembre 1990",
    jeu: "On glisse le jeu dans la fente, à l’arrière.", annee: 1989, choix: [1989, 1990, 1998], support: "cartouche" },
  { id: "ps2", nom: "PlayStation 2", fabricant: "Sony (Japon)", sortie: "4 mars 2000, au Japon", europe: "novembre 2000",
    jeu: "Un tiroir sort. On y pose le jeu. Il tourne.", annee: 2000, choix: [1990, 2000, 2002], support: "disque" },
  { id: "supernintendo", nom: "Super Nintendo", fabricant: "Nintendo (Japon)", sortie: "21 novembre 1990, au Japon", europe: "avril 1992",
    jeu: "On enfonce le jeu dans la fente, sur le dessus.", annee: 1990, choix: [1990, 1992, 2000], support: "cartouche" },
];
