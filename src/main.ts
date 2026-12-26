//console.log("La boutique demarre")
import "./style.css"
import { catalogue } from "./catalogue"
import { formatPrix, estTri,trierProduits, panierVersTexte ,texteVersPanier } from "./outile"
import type { Produit, LignePanier,Tri } from "./types"
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  totalPanier,
  quantiteDans,
  changerQuantite,
  resumeCommande,
  codeValide,
  CODE_PROMO,
  POURCENTAGE_REMISE
} from "./panier";
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (!element) {
    throw new Error(
      `Élément ${selecteur} introuvable : vérifiez index.html`
    );
  }

  return element;
}

const zoneCatalogue =
  trouver<HTMLDivElement>("#catalogue");

const listePanier =
  trouver<HTMLUListElement>("#lignes-panier");

const zoneTotal =
  trouver<HTMLElement>("#total");

const compteur =
  trouver<HTMLSpanElement>("#compteur");

const champRecherche =
  trouver<HTMLInputElement>("#recherche");

const messagePanierVide =
  trouver<HTMLParagraphElement>("#message-panier-vide");

const boutonVider =
  trouver<HTMLButtonElement>("#vider-panier");

const filtreCategorie =
  trouver<HTMLSelectElement>("#filtre-categorie");


function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const reste = produit.stock -
    quantiteDans(panier, produit.id);

  const stockMessage = document.createElement("p");

  if (produit.stock === 0) {
    stockMessage.textContent = "Rupture de stock";
  } else if (reste === 0) {
    stockMessage.textContent =
      "Tout le stock est dans votre panier";
  } else if (reste <= 3) {
    stockMessage.textContent =
      `Plus que ${reste} disponible(s)`;
  } else {
    stockMessage.textContent =
      `En stock : ${reste}`;
  }

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    bouton.textContent = "Ajouter au panier";

    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);

      afficherPanier();
      afficherCatalogue();
    });
  }

  article.append(titre, prix, stockMessage, bouton);

  return article;
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    const message = document.createElement("p");

    message.textContent =
      "Aucun produit ne correspond à votre recherche.";

    zoneCatalogue.replaceChildren(message);
    return;
  }

  zoneCatalogue.replaceChildren(
    ...produits.map(creerCarte)
  );
}

let panier: LignePanier[] =
  texteVersPanier(
    localStorage.getItem("boutique-panier"),
    catalogue
  );

let tri:Tri = "aucun";

function creerLignePanier(
  ligne: LignePanier
): HTMLLIElement {
  const li = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "-";

  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(
      panier,
      ligne.produit.id,
      -1
    );

    afficherPanier();
    afficherCatalogue();
  });


  const quantite = document.createElement("span");
  quantite.textContent = ` ${ligne.quantite} `;

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";

  boutonPlus.disabled =
    ligne.quantite >= ligne.produit.stock;

  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(
      panier,
      ligne.produit.id,
      1
    );

    afficherPanier();
    afficherCatalogue();
  });

  const texte = document.createElement("span");

  texte.textContent =
    `${ligne.produit.nom} : ` +
    formatPrix(ligne.produit.prix * ligne.quantite);

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";

  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(
      panier,
      ligne.produit.id
    );

    afficherPanier();
    afficherCatalogue();
  });

  li.append(
    boutonMoins,
    quantite,
    boutonPlus,
    texte,
    boutonRetirer
  );

  return li;
}
const formulairePromo =
  trouver<HTMLFormElement>("#form-promo");

const champPromo =
  trouver<HTMLInputElement>("#code-promo");

const messagePromo =
  trouver<HTMLParagraphElement>("#message-promo");

const zoneSousTotal =
  trouver<HTMLElement>("#sous-total");

const zoneRemise =
  trouver<HTMLElement>("#remise");

const zoneLivraison =
  trouver<HTMLElement>("#livraison");

const zoneTotalCommande =
  trouver<HTMLElement>("#total-commande");

let codeApplique = "";
function afficherPanier(): void {
  listePanier.replaceChildren(
    ...panier.map(creerLignePanier)
  );

  zoneTotal.textContent =
    formatPrix(totalPanier(panier));

  compteur.textContent =
    String(nombreArticles(panier));

  messagePanierVide.hidden =
    panier.length !== 0;

  boutonVider.disabled =
    panier.length === 0;
  const resume = resumeCommande(panier, codeApplique);

zoneSousTotal.textContent =
  formatPrix(resume.sousTotal);

zoneRemise.textContent =
  formatPrix(resume.remise);

zoneLivraison.textContent =
  resume.livraison === 0
    ? "Offerte"
    : formatPrix(resume.livraison);

zoneTotalCommande.textContent =
  formatPrix(resume.total);

localStorage.setItem(
  "boutique-panier",
  panierVersTexte(panier)
);
  
}

boutonVider.addEventListener("click", () => {
  const confirmation = confirm(
    "Voulez-vous vraiment vider votre panier ?"
  );

  if (confirmation) {
    panier = [];
    afficherPanier();
  }
 
});
afficherCatalogue();
afficherPanier();
function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value
    .trim()
    .toLowerCase();

  const categorie = filtreCategorie.value;

  const filtres = catalogue.filter(produit => {
    const correspondCategorie =
      categorie === "toutes" ||
      produit.categorie === categorie;

    const correspondRecherche =
      produit.nom.toLowerCase().includes(recherche);

    return correspondCategorie && correspondRecherche;
    
  });
  return trierProduits(filtres, tri);
}

champRecherche.addEventListener("input", () => {
  afficherCatalogue();
});

filtreCategorie.addEventListener("change", () => {
  afficherCatalogue();
});

const choixTri = trouver<HTMLSelectElement>("#tri");

choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});
formulairePromo.addEventListener("submit", event => {
  event.preventDefault();

  const code = champPromo.value;

  if (codeValide(code)) {
    codeApplique = CODE_PROMO;

    messagePromo.textContent =
      `Code ${CODE_PROMO} appliqué : ${POURCENTAGE_REMISE} % de remise.`
  } else {
    codeApplique = "";

    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});

