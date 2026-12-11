/* BADHABITS — demo catalogue & store data.
   EVERYTHING in here is placeholder content (names, prices, stock, store details).
   Replace with verified data / connect to the real catalogue before launch. */

const CATS = [
  {id:'collectibles', name:'Collectibles & Figures', short:'Collectibles & Figures', icon:'<path d="M12 2l2.2 5 5.3.5-4 3.6 1.2 5.2L12 13.5 7.3 16.3l1.2-5.2-4-3.6 5.3-.5z"/><path d="M8 21h8"/>'},
  {id:'diecast',     name:'Diecast & Diorama',     short:'Diecast & Models',     icon:'<path d="M3 15l2-5h9l4 3h3v4H3z"/><circle cx="8" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'},
  {id:'helmets',     name:'Helmets & Props',       short:'Helmets & Props',      icon:'<path d="M4 14a8 8 0 0116 0v4h-6l-2-3H4z"/><path d="M9 11h8"/>'},
  {id:'apparel',     name:'Apparel & Merch',       short:'Apparel & Merch',      icon:'<path d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 01-8 0z"/>'},
  {id:'gifts',       name:'Gifts & Quirky',        short:'Gifts & Quirky',       icon:'<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12M3 13h18M12 9c-4 0-5-5-2-5s2 5 2 5zm0 0c4 0 5-5 2-5s-2 5-2 5z"/>'},
  {id:'more',        name:'And More',              short:'And More',             icon:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.400 9.300l6-.7z"/>'}
];
/* filter list from the brief (Screen 03) */
const FILTER_CATS = [
  {id:'anime',name:'Anime & Manga'},{id:'pop',name:'Pop-Culture'},{id:'figures',name:'Figures & Statues'},
  {id:'helmets',name:'Helmets & Props'},{id:'diecast',name:'Diecast & Diorama'},{id:'apparel',name:'Apparel & Merch'},{id:'gifts',name:'Gifts & Collectibles'}
];
/* which homepage shortcut → which filter categories */
const CAT_MAP = {collectibles:['anime','pop','figures'],diecast:['diecast'],helmets:['helmets'],apparel:['apparel'],gifts:['gifts'],more:[]};

/* ---------- generated placeholder artwork (replace with real photography) ---------- */
const PAL = [['#1a1a1a','#C8161D'],['#C8161D','#0E0E0E'],['#2b2b2b','#DC4D45'],['#f1efed','#C8161D'],['#0E0E0E','#f1efed'],['#DC4D45','#fff']];
const GLYPH = {
  anime:'<circle cx="50" cy="26" r="13"/><path d="M30 44h40l6 30H24zM36 74h10v18H36zM54 74h10v18H54z"/><path d="M34 16l8-10 8 8 8-8 8 10z"/>',
  pop:'<path d="M50 8l10 22 24 3-18 16 5 24-21-12-21 12 5-24L16 33l24-3z"/>',
  figures:'<circle cx="50" cy="22" r="12"/><path d="M32 40h36l4 28H28zM34 68h12v24H34zM54 68h12v24H54z"/><rect x="24" y="92" width="52" height="6" rx="2"/>',
  helmets:'<path d="M14 62a36 36 0 0172 0v20H58l-8-12H14z"/><path d="M44 54h42v-8H46z" fill="#fff3" />',
  diecast:'<path d="M8 66l8-20h46l22 14h10v18H8z"/><circle cx="30" cy="78" r="9" fill="#fff"/><circle cx="72" cy="78" r="9" fill="#fff"/><path d="M26 50h16v10H22zM46 50h14l12 10H46z" fill="#fff4"/>',
  apparel:'<path d="M32 10c0 12 36 12 36 0l24 14-8 20-12-5v56H28V39l-12 5-8-20z"/>',
  gifts:'<rect x="16" y="40" width="68" height="50"/><rect x="10" y="30" width="80" height="14"/><path d="M50 30v60" stroke="#fff" stroke-width="7"/><path d="M50 30C30 30 28 8 40 12s10 18 10 18zm0 0c20 0 22-22 10-18s-10 18-10 18z"/>'
};
function art(kind, seed, label){
  const p = PAL[seed % PAL.length];
  const light = p[0]==='#f1efed';
  const fg = (p[0]==='#C8161D'||p[0]==='#DC4D45') ? '#0E0E0E' : p[1];
  const g = GLYPH[kind]||GLYPH.pop;
  const k = seed%3, rot = [-4,0,4][k];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${light?'#d9d4cf':'#000'}" stop-opacity="${light?1:.6}"/></linearGradient>
<radialGradient id="s" cx=".5" cy=".38" r=".55"><stop offset="0" stop-color="#fff" stop-opacity="${light?.9:.3}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<pattern id="d" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".7" fill="${light?'#000':'#fff'}" opacity=".08"/></pattern></defs>
<rect width="100" height="100" fill="url(#g)"/><rect width="100" height="100" fill="url(#d)"/><rect width="100" height="100" fill="url(#s)"/>
<path d="M-5 78L105 62V105H-5z" fill="#000" opacity=".16"/>
<ellipse cx="50" cy="82" rx="26" ry="4.5" fill="#000" opacity=".35"/>
<g transform="translate(50 47) rotate(${rot}) scale(.66) translate(-50 -50)"><g fill="#000" opacity=".28" transform="translate(2.5 3)">${g}</g><g fill="${fg}" stroke="#fff" stroke-opacity=".35" stroke-width="1.2">${g}</g></g>
<rect x="6" y="6" width="22" height="5.5" rx="1" fill="${light?'#000':'#fff'}" opacity=".85"/><text x="17" y="10.2" font-family="Impact,Arial Black,sans-serif" font-size="4" text-anchor="middle" fill="${light?'#fff':'#000'}" letter-spacing=".4">BADHABITS</text>
<text x="50" y="96.5" font-family="Arial,sans-serif" font-weight="700" font-size="3.6" text-anchor="middle" fill="${light?'#000':'#fff'}" opacity=".5" letter-spacing="1">PHOTO COMING SOON</text></svg>`;
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
}

/* ---------- products (PLACEHOLDER) ---------- */
const P = (id,name,cat,kind,price,o={}) => Object.assign({id,name,cat,kind,price,seed:id,stock:20,pop:50,variants:null,badge:null,mrp:null,added:id},o);
const STD = [{n:'Standard',d:0},{n:'Deluxe',d:1800}];
const PRODUCTS = [
  P(1,'Chibi Figure – Frost Blue','anime','anime',4999,{img:'anime-1',variants:STD,pop:98,badge:'Best Seller',stock:9}),
  P(2,'Collectible Helmet – Gold Visor','helmets','helmets',12999,{img:'helmet-gold',pop:95,badge:'Limited',stock:3}),
  P(3,'Anime Figure – Little Explorer & Tiger','anime','anime',3499,{img:'explorer',pop:90,added:41}),
  P(4,'Diecast Roadster 1:24 – Track Edition','diecast','diecast',2299,{img:'diecast-blue',pop:88,variants:[{n:'Blue',d:0},{n:'Red',d:0},{n:'Black',d:200}]}),
  P(5,'Helmet Replica – Gloss White','helmets','helmets',9499,{img:'helmet-1',pop:80,added:30}),
  P(6,'Anime Figure – Scholar Mage','anime','anime',3999,{img:'scholar',pop:76,added:42}),
  P(7,'Graphic Hoodie – Midnight','apparel','apparel',2499,{img:'apparel-1',variants:[{n:'S',d:0},{n:'M',d:0},{n:'L',d:0},{n:'XL',d:0,out:true}],pop:70,added:27}),
  P(8,'Collector Prop – Knight Gauntlets','helmets','helmets',6999,{img:'gauntlets',pop:92,badge:'New',added:44}),
  P(9,'Statue – Spartan Warrior Bust','figures','figures',7999,{img:'spartan',pop:60,added:22,stock:4}),
  P(10,'Diorama Set – Garage Scene','diecast','diecast',3299,{img:'diecast-2',pop:66,added:25,badge:'New'}),
  P(11,'Diecast SUV 1:18 – Crimson','diecast','diecast',5499,{img:'suv-red',pop:84,added:38,mrp:5999}),
  P(12,'Anime Figure – Desert Nomad','anime','anime',5499,{img:'nomad',variants:STD,pop:99,added:39,badge:'New'}),
  P(13,'Shadow Ninja Figure – Hooded','figures','figures',3999,{img:'ninja',pop:72,added:37}),
  P(14,'Armoured Hero Statue – Battle Worn','figures','figures',8499,{img:'armor',pop:94,added:36}),
  P(15,'Pirate Captain Figure – Parrot Edition','pop','pop',4299,{img:'pirate',pop:78,added:35}),
  P(16,'Retro Racer Diecast 1:32','diecast','diecast',1499,{img:'car-retro',pop:55,added:20}),
  P(17,'Colour-Block Shirt Pack','apparel','apparel',1799,{img:'shirts',variants:[{n:'S',d:0},{n:'M',d:0},{n:'L',d:0},{n:'XL',d:0}],pop:64,added:19}),
  P(18,'Dragon-Wing Desk Lamp','gifts','gifts',2999,{img:'lamp',pop:82,added:34,badge:'New'}),
  P(19,'Flame Fidget Spinner','gifts','gifts',499,{img:'spinner',photo:true,pop:58,added:15}),
  P(20,'Plush Pal – Unicorn Gang','gifts','gifts',699,{img:'gift-2',pop:86,added:33,stock:0}),
  P(21,'Knight of the Realm Statue','figures','figures',8999,{img:'knight',pop:89,added:43,badge:'New'}),
  P(22,'Plush Trio – Cuddly Friends','gifts','gifts',899,{img:'gift-1',pop:45,added:12}),
  P(23,'Helmet – Pastel Blossom','helmets','helmets',3799,{img:'helmet-4',pop:48,added:10}),
  P(24,'Diecast SUV 1:18 – Slate Grey','diecast','diecast',5299,{img:'suv-grey',pop:74,added:32,mrp:5799}),
  P(25,'Hoodie Trio – Soft Tones','apparel','apparel',3999,{img:'hoodies',photo:true,variants:[{n:'S',d:0},{n:'M',d:0},{n:'L',d:0},{n:'XL',d:0}],pop:68,added:29}),
  P(26,'Diecast Coupe 1:24 – Teal Spoiler','diecast','diecast',2599,{img:'car-teal',pop:71,added:31}),
  P(27,'Vinyl Pal – Flying Pig','pop','pop',1999,{img:'pop-1',pop:77,added:28,badge:'New'}),
  P(28,'Anime Figure – Beret Girl','anime','anime',2799,{img:'girl-beret',pop:69,added:26}),
  P(29,'Streetwear Set – Shadow Hoodie','apparel','apparel',4499,{img:'ninja-street',photo:true,variants:[{n:'S',d:0},{n:'M',d:0},{n:'L',d:0},{n:'XL',d:0}],pop:63,added:24}),
  P(30,'Rustic Helmet – Classic Black','helmets','helmets',8499,{img:'helmet-2',pop:57,added:21})
];
const PROD_BY_ID = Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));

/* ---------- stores (PLACEHOLDER — verify addresses, hours, phones, coordinates) ---------- */
const STORES = [
  {id:'malleshwaram',name:'Malleshwaram',area:'Malleshwaram',x:38,y:30,q:'BADHABITS Malleshwaram Bengaluru',seed:1},
  {id:'jayanagar',name:'Jayanagar',area:'Jayanagar',x:44,y:66,q:'BADHABITS Jayanagar Bengaluru',seed:2},
  {id:'hsr',name:'HSR Layout',area:'HSR Layout',x:76,y:78,q:'BADHABITS HSR Layout Bengaluru',seed:3}
];
const IG_URL = 'https://www.instagram.com/badhabits.official/';
const COUPONS = {BAD10:{type:'pct',v:10,label:'10% off'},WELCOME200:{type:'flat',v:200,label:'₹200 off',min:1500}}; /* demo only */

function storeArt(seed){
  const cols=['#C8161D','#E0A030','#F3D9A4','#8a2b1c'];
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#1b1008"/>`;
  for(let r=0;r<4;r++){s+=`<rect x="6" y="${8+r*22}" width="148" height="3" fill="#6b4a2b"/>`;for(let i=0;i<13;i++){const h=10+((i*7+r*5+seed*3)%9);s+=`<rect x="${9+i*11.2}" y="${8+r*22-h}" width="8.5" height="${h}" rx="1.5" fill="${cols[(i+r+seed)%4]}"/>`}}
  s+=`<rect x="6" y="94" width="148" height="3" fill="#6b4a2b"/><rect width="160" height="100" fill="url(#v)" opacity=".0"/></svg>`;
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(s);
}

/* transparent product cut-out (placeholder for real PNG cut-outs) */
const CUT = {anime:['#E8B13A','anime'],pop:['#C8161D','pop'],figures:['#fff','figures'],helmets:['#C8161D','helmets'],diecast:['#E8B13A','diecast'],apparel:['#fff','apparel'],gifts:['#C8161D','gifts']};
function cutout(cat){
  const c=CUT[cat]||['#C8161D','pop'], g=GLYPH[c[1]];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><ellipse cx="50" cy="94" rx="30" ry="3.5" fill="#000" opacity=".3"/><g transform="translate(50 50) scale(.92) translate(-50 -50)"><g fill="#000" opacity=".3" transform="translate(2 3)">${g}</g><g fill="${c[0]}" stroke="#0E0E0E" stroke-width="2.2" stroke-linejoin="round">${g}</g><g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1" transform="translate(-1 -1)">${g}</g></g></svg>`;
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
}
const MEDALS=[['anime','Anime & Manga'],['pop','Pop-Culture'],['figures','Figures & Statues'],['helmets','Helmets & Props'],['diecast','Diecast & Diorama'],['apparel','Apparel & Merch'],['gifts','Gifts & Collectibles'],['all','Shop All']];

/* ---------- SAMPLE PHOTOS (royalty-free; see assets/img/CREDITS.md). Replace with real product photography. ---------- */
const POOL = {figure:5,helmet:4,diecast:5,apparel:2,gift:4,store:4};
const KIND_POOL = {anime:'figure',pop:'figure',figures:'figure',helmets:'helmet',diecast:'diecast',apparel:'apparel',gifts:'gift'};
const photoPool = k => KIND_POOL[k] || k;
const photo = (kind, seed=0, i=0) => { const s=photoPool(kind), n=POOL[s]||1; return 'assets/img/'+s+'-'+(((seed+i)%n)+1)+'.jpg'; };

/* ---------- background-removed cut-outs of the sample photos (assets/img/cut/*.png) ---------- */
const CUTS = {figure:['anime-1','figure-4','figure-5','gift-2','gift-1'],helmet:['helmet-gold','helmet-1','helmet-2','helmet-4'],diecast:['diecast-blue','diecast-2','diecast-1','diecast-3'],apparel:['apparel-1','apparel-2'],gift:['gift-2','gift-1']};
const cutFor = (kind, seed=0) => { const l = CUTS[photoPool(kind)] || CUTS.figure; return 'assets/img/cut/' + l[seed % l.length] + '.png'; };
const MEDAL_CUT = {anime:'anime-1',pop:'pop-1',figures:'knight',helmets:'helmet-gold',diecast:'diecast-blue',apparel:'apparel-1',gifts:'lamp'};

/* categories whose supplied image has no clean cut-out: shown filling the bubble instead */
const MEDAL_PHOTO = {};
