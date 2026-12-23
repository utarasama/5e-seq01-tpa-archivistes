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


// Les consoles mystères : la première est la mission 4, les suivantes sont dans le bonus.
// Chaque indice mène à une question. La place sur la frise se calcule avec l'année.
const MYSTERES = [
  { id: "saturn", nom: "Saturn", fabricant: "Sega (Japon)", annee: 1994, support: "disque",
    sortie: "22 novembre 1994, au Japon", europe: "juillet 1995", jeu: "On ouvre le couvercle et on pose le jeu. Il tourne.",
    lignee: ["On ouvre le couvercle et on pose le jeu. Il tourne.", "Un jeu qui tourne : est-ce une cartouche ou un disque ?"],
    place: ["Elle est plus récente que la Super Nintendo, mais plus ancienne que la Dreamcast.", "La console va entre la Super Nintendo et la Dreamcast."],
    date: ["Quand la Dreamcast sort, la console mystère a déjà 4 ans.", "La Dreamcast sort en 1998. Reculez de 4 ans.", [1991, 1994, 2002]],
    marque: ["Son fabricant a aussi créé la Mega Drive et la Dreamcast.", "Cliquez sur la Mega Drive dans la frise pour relire sa fiche.", "Sega", ["Nintendo", "Sega", "Sony"]] },
  { id: "ds", nom: "Nintendo DS", fabricant: "Nintendo (Japon)", annee: 2004, support: "cartouche",
    sortie: "21 novembre 2004, en Amérique du Nord", europe: "mars 2005", jeu: "On glisse le petit jeu dans la fente, en haut.",
    lignee: ["On glisse le petit jeu dans une fente. Rien ne tourne.", "Rien ne tourne : est-ce une cartouche ou un disque ?"],
    place: ["Elle est plus récente que la GameCube, mais plus ancienne que la Xbox 360.", "La console va entre la GameCube et la Xbox 360."],
    date: ["Elle sort un an avant la Xbox 360.", "La Xbox 360 sort en 2005. Reculez d’un an.", [2002, 2004, 2006]],
    marque: ["Son fabricant a aussi créé la Game Boy et la Switch.", "Cliquez sur la Game Boy dans la frise pour relire sa fiche.", "Nintendo", ["Nintendo", "Sega", "Microsoft"]] },
  { id: "ps3", nom: "PlayStation 3", fabricant: "Sony (Japon)", annee: 2006, support: "disque",
    sortie: "11 novembre 2006, au Japon", europe: "mars 2007", jeu: "On glisse le jeu dans une fente, à l’avant. Il tourne.",
    lignee: ["On glisse le jeu dans une fente. Attention : il tourne, et un laser le lit !", "La fente est un piège. Qu’est-ce qui est lu par un laser ?"],
    place: ["Elle est plus récente que la Xbox 360, mais plus ancienne que la Switch.", "La console va entre la Xbox 360 et la Switch."],
    date: ["Elle sort 6 ans après la PlayStation 2.", "La PlayStation 2 sort en 2000. Avancez de 6 ans.", [2006, 2010, 2016]],
    marque: ["Son fabricant a aussi créé la PlayStation 2.", "Cliquez sur la PlayStation 2 dans la frise pour relire sa fiche.", "Sony", ["Microsoft", "Nintendo", "Sony"]] },
  { id: "vita", nom: "PlayStation Vita", fabricant: "Sony (Japon)", annee: 2011, support: "cartouche",
    sortie: "17 décembre 2011, au Japon", europe: "février 2012", jeu: "On glisse le petit jeu dans une fente. Rien ne tourne.",
    lignee: ["Le jeu est tout petit. Il contient une puce mémoire.", "Où trouve-t-on une puce mémoire : dans une cartouche ou sur un disque ?"],
    place: ["Quand elle sort, la Xbox 360 existe déjà. La Switch n’existe pas encore.", "La console va entre la Xbox 360 et la Switch."],
    date: ["Elle sort 6 ans avant la Switch.", "La Switch sort en 2017. Reculez de 6 ans.", [2007, 2011, 2013]],
    marque: ["Son fabricant a aussi créé une console à disque sortie en 2000.", "Trouvez la console de 2000 sur la frise, puis relisez sa fiche.", "Sony", ["Nintendo", "Sega", "Sony"]] },
];

const PAR_ID = Object.fromEntries([...CONSOLES, ...MYSTERES].map(c => [c.id, c]));
const PAR_DATE = [...CONSOLES].sort((a, b) => a.annee - b.annee);
const SUPPORTS = { cartouche: "Cartouche", disque: "Disque" };
