const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
test("depuis l’accueil propriétaire, accès voyageur dans le menu, le premier écran et les biens",()=>{
 const home=fs.readFileSync("index.html","utf8"),stay=fs.readFileSync("sejour-zenata/index.html","utf8");
 const link=/<a\b[^>]*href="\/sejour-zenata\/\?utm_source=site"[^>]*>Trouver un logement<\/a>/;
 const nav=home.match(/<header>[\s\S]*?<\/header>/)[0];
 const hero=home.match(/<section class="hero stay-front"[\s\S]*?<\/section>/)[0];
 const properties=home.match(/<section\b[^>]*id="biens"[\s\S]*?<\/section>/)[0];
 for(const block of [nav,hero,properties])assert.match(block,link);
 assert.match(nav,/href="simulateur\.html"\s*>Faire une simulation/);
 assert.match(hero,/id="cta-wa"[^>]*>Contact propriétaires/);
 assert.match(properties,/Demander une estimation/);
 const choices=[...stay.matchAll(/href="(https:\/\/www\.airbnb\.(?:com|fr)\/rooms\/\d+)" data-stay-click=/g)];
 assert.equal(choices.length,3);
 assert.equal(new Set(choices.map(m=>m[1])).size,3);
 assert.doesNotMatch(stay,/<form|wa\.me|mailto:/);
});
