import {PRODUCTS,money,setImage,catalogAvailable} from "./products.js";
const products=Object.values(PRODUCTS);
const flash=document.querySelector("#flash-products"),best=document.querySelector(".best-grid");
function render(grid,selector,items){
 const template=grid.querySelector(selector)?.cloneNode(true);grid.replaceChildren();
 if(!template)return;
 for(const p of items){
  const card=template.cloneNode(true);setImage(card.querySelector("img"),p);
  card.querySelector("h3").textContent=p.name;card.querySelector(".product-select").href="/sorprendeme?producto="+encodeURIComponent(p.id);
  card.querySelector(".price-old")?.remove();
  const price=card.querySelector(".price-new");if(price)price.textContent=money(p.priceCents);
  grid.append(card);
 }
 if(!items.length){const note=document.createElement("p");note.textContent=catalogAvailable?"No hay productos disponibles.":"Catálogo no disponible.";grid.append(note);}
}
render(flash,".flash-card",products);
flash.dataset.renderedProducts=String(products.length);
const bestProducts=["flexible-sneakers-gray","sport-orange-white","martin-dingman-brown","casual-boots-brown"].map(id=>PRODUCTS[id]).filter(Boolean);
render(best,".best-item",bestProducts);
best.dataset.renderedProducts=String(bestProducts.length);
document.querySelector(".best-stars")?.remove();
document.querySelector("#best-title").textContent="Explora nuestros productos";
const buy=document.querySelector(".best-actions .best-btn");
if(buy)buy.href="/coleccion";
window.dispatchEvent(new Event("resize"));
