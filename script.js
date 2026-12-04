// ---- Menu data: edit this array to change the menu ----
const MENU = [
  {id:1,name:"Paneer Tikka",cat:"Starters",price:240,veg:true,emoji:"🧀",desc:"Charred cottage cheese with mint chutney."},
  {id:2,name:"Chicken Seekh Kebab",cat:"Starters",price:280,veg:false,emoji:"🍢",desc:"Spiced minced chicken, grilled on skewers."},
  {id:3,name:"Veg Samosa (2 pcs)",cat:"Starters",price:60,veg:true,emoji:"🥟",desc:"Crisp pastry with spiced potato and peas."},
  {id:4,name:"Dal Makhani",cat:"Mains",price:260,veg:true,emoji:"🍲",desc:"Black lentils slow-cooked overnight with butter."},
  {id:5,name:"Butter Chicken",cat:"Mains",price:340,veg:false,emoji:"🍗",desc:"Tandoori chicken in a creamy tomato gravy."},
  {id:6,name:"Palak Paneer",cat:"Mains",price:270,veg:true,emoji:"🥬",desc:"Paneer cubes in smooth spinach gravy."},
  {id:7,name:"Veg Biryani",cat:"Rice & Breads",price:230,veg:true,emoji:"🍚",desc:"Basmati layered with vegetables and saffron."},
  {id:8,name:"Chicken Biryani",cat:"Rice & Breads",price:320,veg:false,emoji:"🍛",desc:"Dum-cooked rice with tender chicken."},
  {id:9,name:"Garlic Naan",cat:"Rice & Breads",price:55,veg:true,emoji:"🫓",desc:"Tandoor-baked bread brushed with garlic butter."},
  {id:10,name:"Gulab Jamun (2 pcs)",cat:"Desserts",price:90,veg:true,emoji:"🍮",desc:"Warm milk dumplings in cardamom syrup."},
  {id:11,name:"Kulfi Falooda",cat:"Desserts",price:130,veg:true,emoji:"🍨",desc:"Pistachio kulfi with rose syrup and vermicelli."},
  {id:12,name:"Masala Chai",cat:"Drinks",price:40,veg:true,emoji:"☕",desc:"Ginger and cardamom tea, brewed strong."},
  {id:13,name:"Sweet Lassi",cat:"Drinks",price:80,veg:true,emoji:"🥛",desc:"Thick chilled yogurt drink."}
];
const GST = 0.05, DELIVERY = 40, FREE_ABOVE = 500;
const $ = id => document.getElementById(id);
const money = n => "₹" + Math.round(n);
let cart = JSON.parse(localStorage.getItem("cart") || "{}"); // {id: qty}
let state = {cat:"All", q:"", veg:false};

function renderTabs(){
  const cats = ["All", ...new Set(MENU.map(m => m.cat))];
  $("tabs").innerHTML = cats.map(c => `<button class="${c===state.cat?'on':''}" data-c="${c}">${c}</button>`).join("");
}
function renderMenu(){
  const items = MENU.filter(m =>
    (state.cat==="All" || m.cat===state.cat) &&
    (!state.veg || m.veg) &&
    m.name.toLowerCase().includes(state.q));
  $("menu").innerHTML = items.map(m => `
    <article class="card">
      <div class="pic" aria-hidden="true">${m.emoji}</div>
      <div class="body">
        <h3><span class="dot ${m.veg?'':'nv'}" title="${m.veg?'Vegetarian':'Non-vegetarian'}"></span>${m.name}</h3>
        <p>${m.desc}</p>
        <div class="row"><span class="price">${money(m.price)}</span>
        <button class="add" data-add="${m.id}">Add</button></div>
      </div>
    </article>`).join("");
  $("empty").hidden = items.length > 0;
}
function renderCart(){
  const ids = Object.keys(cart);
  const lines = ids.map(id => ({...MENU.find(m => m.id==id), qty:cart[id]}));
  const sub = lines.reduce((s,l) => s + l.price*l.qty, 0);
  const gst = sub*GST, del = sub===0 ? 0 : (sub>=FREE_ABOVE ? 0 : DELIVERY);
  $("cartList").innerHTML = lines.map(l => `
    <li><div><strong>${l.name}</strong><br><small>${money(l.price)} each</small></div>
    <div class="qty"><button data-dec="${l.id}" aria-label="Remove one ${l.name}">−</button>
    <span>${l.qty}</span><button data-inc="${l.id}" aria-label="Add one ${l.name}">+</button></div>
    <strong>${money(l.price*l.qty)}</strong></li>`).join("");
  $("cartEmpty").hidden = ids.length > 0;
  $("bill").hidden = ids.length === 0;
  $("sub").textContent = money(sub);
  $("gst").textContent = money(gst);
  $("del").textContent = del ? money(del) : "Free";
  $("total").textContent = money(sub+gst+del);
  $("cartCount").textContent = lines.reduce((s,l) => s + l.qty, 0);
  localStorage.setItem("cart", JSON.stringify(cart));
}
function change(id, d){
  cart[id] = (cart[id]||0) + d;
  if(cart[id] <= 0) delete cart[id];
  renderCart();
}
function toggleDrawer(open){
  $("drawer").classList.toggle("open", open);
  $("drawer").setAttribute("aria-hidden", !open);
  $("scrim").hidden = !open;
}

$("tabs").onclick = e => { if(e.target.dataset.c){ state.cat = e.target.dataset.c; renderTabs(); renderMenu(); } };
$("search").oninput = e => { state.q = e.target.value.toLowerCase().trim(); renderMenu(); };
$("vegOnly").onchange = e => { state.veg = e.target.checked; renderMenu(); };
$("menu").onclick = e => { if(e.target.dataset.add) change(+e.target.dataset.add, 1); };
$("cartList").onclick = e => {
  if(e.target.dataset.inc) change(+e.target.dataset.inc, 1);
  if(e.target.dataset.dec) change(+e.target.dataset.dec, -1);
};
$("openCart").onclick = () => toggleDrawer(true);
$("closeCart").onclick = $("scrim").onclick = () => toggleDrawer(false);
document.addEventListener("keydown", e => { if(e.key==="Escape") toggleDrawer(false); });
$("checkout").onsubmit = e => {
  e.preventDefault();
  const name = new FormData(e.target).get("name");
  const orderNo = "CK" + Math.floor(1000 + Math.random()*9000);
  $("mText").textContent = `Thanks, ${name}. Order ${orderNo} for ${$("total").textContent} will reach you in about 35 minutes.`;
  $("modal").hidden = false;
  cart = {}; renderCart(); e.target.reset(); toggleDrawer(false);
};
$("mClose").onclick = () => $("modal").hidden = true;

renderTabs(); renderMenu(); renderCart();
