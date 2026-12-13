const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
test("un CTA voyageur par premier écran, et une photo réelle locale, légère et identifiée",()=>{
 const home=fs.readFileSync("index.html","utf8"),stay=fs.readFileSync("sejour-zenata/index.html","utf8");
 const front=home.match(/<section class="hero stay-front"[\s\S]*?<\/section>/)[0];
 const guest=stay.match(/<section class="hero"[\s\S]*?<\/section>/)[0];
 for (const page of [front,guest]){
  assert.equal([...page.matchAll(/<h1\b/g)].length,1);
  assert.ok(page.indexOf("<a class=")<page.indexOf("<img"),"CTA avant l'image au premier rendu empilé");
  assert.match(page,/figcaption>Les Arènes · salon du logement deux chambres/);
  assert.match(page,/src="\/sejour-zenata\/media\/les-arenes-salon\.jpg" width="1440" height="1799" fetchpriority="high"/);
  assert.match(page,/Airbnb/);
 }
 assert.equal([...front.matchAll(/class="btn stay-primary"/g)].length,1);
 assert.match(front,/href="simulateur.html">Estimer son potentiel locatif/);
 assert.equal([...guest.matchAll(/class="hero-cta"/g)].length,1);
 assert.match(guest,/href="#logements">Comparer les trois logements/);
 assert.match(stay,/id="logements"/);
 assert.match(home,/@media\(max-width:700px\)\{\.stay-front \.stay-grid\{grid-template-columns:1fr/);
 assert.match(stay,/@media\(max-width:45rem\).*\.hero\{[^}]*grid-template-columns:1fr/);
 assert.ok(fs.statSync("sejour-zenata/media/les-arenes-salon.jpg").size<300000);
 assert.match(home,/<img alt="" src="\/logo\/logo_dore_picto.png"/);
 assert.ok(fs.statSync("logo/logo_dore_picto.png").size<12000);
});
