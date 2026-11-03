const app = document.querySelector('#app')!;

app.innerHTML = `<h1>My Boutique</h1><div id="produits"></div>`;

const divProduits = document.querySelector('#produits')!;

fetch('https://dummyjson.com/products?limit=4')
  .then(response => response.json())
  .then(data => {
    const produits = data.products;

    produits.forEach((produit: any) => {
      divProduits.innerHTML += `
      <div style="border: 1px solid gray; padding: 10px; margin: 10px;">
        <h3>${produit.title}</h3>
        <p>Price: ${produit.price} $</p>
        <img src="${produit.thumbnail}" width="150" />
      </div>
      `;
    });
  });