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

// Mission 2 : les périodes de la frise.
const PERIODES = [[1980, 1989], [1990, 1999], [2000, 2009], [2010, 2019]];

// Mission 3 : les questions posées quand les deux lignées sont formées.
const QUESTIONS_LIGNEES = [
  { id: "l-intrus", titre: "Quelle console récente utilise encore une cartouche ?", bonne: "switch",
    choix: [["xbox360", "Xbox 360"], ["switch", "Switch"], ["gameboy", "Game Boy"]],
    aide: "Regardez la lignée à cartouche : quelle console a la date la plus récente ?" },
  { id: "l-fonction", titre: "Cartouche et disque ont la même fonction. Laquelle ?", bonne: "stocker",
    choix: [["image", "Afficher l’image"], ["stocker", "Stocker le jeu"], ["commander", "Commander le héros"]],
    aide: "Pensez à ce qu’on met dans la console avant de jouer." },
  { id: "l-principe", titre: "Qu’est-ce qui change d’une lignée à l’autre ?", bonne: "principe",
    choix: [["principe", "La façon de stocker le jeu"], ["but", "On ne joue plus"], ["fabricant", "Le pays de fabrication"]],
    aide: "Une cartouche contient une puce mémoire. Un disque est lu par un laser." },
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

// Bonus pour les plus rapides : d'abord ces vrai ou faux, puis les autres consoles mystères.
const BONUS = [
  { id: "b-1", titre: "La Game Boy est plus ancienne que la Super Nintendo.", bonne: "vrai", aide: "Comparez les deux dates sur la frise." },
  { id: "b-2", titre: "Toutes les consoles sorties après 2000 utilisent un disque.", bonne: "faux", aide: "Regardez la console la plus récente." },
  { id: "b-3", titre: "La Xbox 360 vient du Japon.", bonne: "faux", aide: "Cliquez sur la Xbox 360 pour relire sa fiche." },
  { id: "b-4", titre: "Dans ces 9 consoles, 4 sont de Nintendo.", bonne: "vrai", aide: "Cliquez sur les consoles et comptez celles de Nintendo." },
  { id: "b-5", titre: "La Dreamcast est arrivée en Europe la même année qu’au Japon.", bonne: "faux", aide: "Relisez la fiche de la Dreamcast." },
  { id: "b-6", titre: "Plus de 25 ans séparent la Mega Drive et la Switch.", bonne: "vrai", aide: "Calculez : 2017 moins 1988." },
];

// Les 4 missions : consigne (pop-up de départ), exemple animé et bilan (pop-up de fin).
const MISSIONS = [
  { nom: "Enquêter", picto: "loupe", but: "Trouvez l’année et le support de chaque console.",
    etapes: [["main", "Cliquez sur une console pour ouvrir sa fiche."], ["oui", "Cliquez sur la bonne année, puis sur le bon support."], ["souris", "Fiche archivée ? Passez la souris à votre voisin."]],
    trouve: "Vos 8 fiches sont complètes. Vous connaissez l’année et le support de chaque console." },
  { nom: "Classer", picto: "frise", but: "Rangez les 8 consoles sur la frise, de la plus ancienne à la plus récente.",
    etapes: [["loupe", "Lisez l’année sur la carte."], ["main", "Glissez la carte dans sa case."], ["souris", "Toutes les 4 cartes, passez la souris."]],
    trouve: "De la Mega Drive à la Switch, 29 ans d’histoire sont rangés dans l’ordre." },
  { nom: "Regrouper", picto: "lignees", but: "Formez deux lignées : à cartouche et à disque.",
    etapes: [["main", "Glissez chaque console dans sa lignée."], ["loupe", "Observez les deux lignées."], ["oui", "Répondez aux 3 questions."]],
    trouve: "La fonction est la même : stocker le jeu. C’est la façon de le stocker qui change." },
  { nom: "Mystère", picto: "mystere", but: "Une console n’a plus ni nom ni date. Retrouvez sa place !",
    etapes: [["fiche", "Lisez l’indice."], ["oui", "Répondez pour débloquer l’indice suivant."], ["loupe", "Besoin d’aide ? Cliquez sur une console de la frise pour relire sa fiche."]],
    trouve: "" },
];

// Les pop-ups d'explication du bonus.
const TUTO_BONUS = [
  { surtitre: "Bonus, défi 1 sur 2", but: "Vrai ou faux ?",
    etapes: [["fiche", "Lisez la phrase."], ["loupe", "Vérifiez : cliquez sur une console pour relire sa fiche."], ["oui", "Choisissez « Vrai » ou « Faux »."]] },
  { surtitre: "Bonus, défi 2 sur 2", but: "Trois autres consoles mystères !",
    etapes: [["fiche", "Lisez l’indice."], ["oui", "Répondez pour débloquer l’indice suivant."], ["mystere", "Au bout de 4 indices, la console est dévoilée."]] },
];
