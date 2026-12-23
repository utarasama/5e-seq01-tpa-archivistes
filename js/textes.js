// Les 5 missions : consigne (pop-up de départ), exemple animé et bilan (pop-up de fin).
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
  { nom: "Restaurer", picto: "restaurer", but: "Il manque une pièce dans chaque manette. Retrouvez-la !",
    lien: "Une console doit aussi détecter l’action du joueur.",
    etapes: [["fiche", "Lisez la fiche : que faisait le héros quand on jouait ?"], ["main", "Montez la pièce qui manque dans la manette."], ["heros", "Faites le geste demandé et regardez le héros."]],
    trouve: "La fonction est la même : détecter l’action du joueur. C’est la façon de la détecter qui change." },
  { nom: "Retenir", picto: "mot", but: "Placez les 4 mots-clés sur leur définition.",
    etapes: [["fiche", "Lisez la définition et regardez l’exemple."], ["main", "Glissez le bon mot sur la carte."], ["souris", "Au bout de 2 mots, passez la souris."]],
    trouve: "Vous connaissez les 4 mots à retenir pour parler de l’évolution des objets." },
];
