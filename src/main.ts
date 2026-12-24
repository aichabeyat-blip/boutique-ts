//console.log("La boutique demarre")
import "./style.css"
import { catalogue } from "./catalogue"
import { formatPrix } from "./outile"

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

const filtreCategorie =
  trouver<HTMLSelectElement>("#filtre-categorie");
