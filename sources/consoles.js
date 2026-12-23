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

// Mission 4 : la console mystère. Chaque indice mène à une question.
const MYSTERE = {
  id: "mystere", nom: "Saturn", fabricant: "Sega (Japon)", annee: 1994, support: "disque",
  sortie: "22 novembre 1994, au Japon", europe: "juillet 1995", jeu: "On ouvre le couvercle et on pose le jeu. Il tourne.",
  indices: [
    { id: "m-lignee", indice: "On ouvre le couvercle et on pose le jeu. Il tourne.", titre: "Quelle est sa lignée ?", bonne: "disque",
      choix: [["cartouche", "À cartouche", "cartouche"], ["disque", "À disque", "disque"]],
      aide: "Un jeu qui tourne : est-ce une cartouche ou un disque ?" },
    { id: "m-place", indice: "Elle est plus récente que la Super Nintendo, mais plus ancienne que la Dreamcast.",
      titre: "Où va-t-elle sur la frise ? Glissez la carte « ? » sur un signe +.",
      aide: "Trouvez la Super Nintendo et la Dreamcast sur la frise. La console va entre les deux." },
    { id: "m-annee", indice: "Quand la Dreamcast sort, la console mystère a déjà 4 ans.", titre: "En quelle année est-elle sortie ?", bonne: 1994,
      choix: [[1991, "1991"], [1994, "1994"], [2002, "2002"]],
      aide: "La Dreamcast sort en 1998. Reculez de 4 ans." },
    { id: "m-fabricant", indice: "Son fabricant a aussi créé la Mega Drive et la Dreamcast.", titre: "Qui l’a fabriquée ?", bonne: "sega",
      choix: [["nintendo", "Nintendo"], ["sega", "Sega"], ["sony", "Sony"]],
      aide: "Cliquez sur la Mega Drive dans la frise pour relire sa fiche." },
  ],
};

// Bonus pour les plus rapides.
const BONUS = [
  { id: "b-1", titre: "La Game Boy est plus ancienne que la Super Nintendo.", bonne: "vrai", aide: "Comparez les deux dates sur la frise." },
  { id: "b-2", titre: "Toutes les consoles sorties après 2000 utilisent un disque.", bonne: "faux", aide: "Regardez la console la plus récente." },
  { id: "b-3", titre: "La Xbox 360 vient du Japon.", bonne: "faux", aide: "Cliquez sur la Xbox 360 pour relire sa fiche." },
  { id: "b-4", titre: "Nintendo a fabriqué 4 de ces consoles.", bonne: "vrai", aide: "Cliquez sur les consoles et comptez celles de Nintendo." },
  { id: "b-5", titre: "La Dreamcast est arrivée en Europe la même année qu’au Japon.", bonne: "faux", aide: "Relisez la fiche de la Dreamcast." },
  { id: "b-6", titre: "Plus de 25 ans séparent la Mega Drive et la Switch.", bonne: "vrai", aide: "Calculez : 2017 moins 1988." },
];

// Les 4 missions : consigne (pop-up de départ), exemple animé et bilan (pop-up de fin).
const MISSIONS = [
  { nom: "Enquêter", picto: "loupe", but: "Trouvez l’année et le support de chaque console.",
    etapes: [["fiche", "Ouvrez une fiche et lisez-la."], ["oui", "Cliquez sur la bonne année, puis sur le bon support."], ["souris", "Fiche finie ? Passez la souris à votre voisin."]],
    trouve: "Vos 8 fiches sont complètes. Vous connaissez l’année et le support de chaque console." },
  { nom: "Classer", picto: "frise", but: "Rangez les 8 consoles sur la frise, de la plus ancienne à la plus récente.",
    etapes: [["loupe", "Lisez l’année sur la carte."], ["main", "Glissez la carte dans sa case."], ["souris", "Carte rangée ? Passez la souris."]],
    trouve: "De la Mega Drive à la Switch, 29 ans d’histoire sont rangés dans l’ordre." },
  { nom: "Regrouper", picto: "lignees", but: "Formez deux lignées : à cartouche et à disque.",
    etapes: [["main", "Glissez chaque console dans sa lignée."], ["loupe", "Observez les deux lignées."], ["oui", "Répondez aux 3 questions."]],
    trouve: "La fonction est la même : stocker le jeu. C’est la façon de le stocker qui change." },
  { nom: "Mystère", picto: "mystere", but: "Une console n’a plus ni nom ni date. Retrouvez sa place !",
    etapes: [["fiche", "Lisez l’indice."], ["oui", "Répondez pour débloquer l’indice suivant."], ["loupe", "Besoin d’aide ? Cliquez sur une console de la frise pour relire sa fiche."]],
    trouve: "" },
];
