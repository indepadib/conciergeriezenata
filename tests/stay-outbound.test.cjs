const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { handler } = require("../netlify/functions/stay-outbound");
const html = fs.readFileSync("sejour-zenata/index.html", "utf8");
const js = fs.readFileSync("sejour-zenata/outbound.js", "utf8");
const routes = [
  ["https://www.airbnb.fr/rooms/1577817308886051241", "studio-terrasse"],
  ["https://www.airbnb.fr/rooms/1566806686132378836", "terrasse-vue-mer"],
  ["https://www.airbnb.com/rooms/1696318240019336138", "les-arenes-862"]
];
test("landing native directs vers trois annonces exactes; pas du lien vérifié 410", () => {
  const actual = Array.from(html.matchAll(/href="(https:\/\/www\.airbnb\.(?:fr|com)\/rooms\/\d+)" data-stay-click="([^"]+)"/g), ([,u,l]) => [u,l]);
  assert.deepEqual(actual, routes);
  assert.doesNotMatch(html, /<(form|iframe)\b|wa\.me|mailto:|1575559927018785924/);
  assert.match(html, /<link rel="canonical" href="https:\/\/conciergeriezenata\.com\/sejour-zenata\/">/);
  assert.match(fs.readFileSync("sitemap.xml","utf8"), /<loc>https:\/\/conciergeriezenata\.com\/sejour-zenata\/<\/loc>/);
  assert.match(fs.readFileSync("index.html","utf8"), /href="\/sejour-zenata\/\?utm_source=site"/);
  assert.doesNotMatch(fs.readFileSync("assets/properties.js","utf8"), /1575559927018785924/);
  assert.match(html, /@media\(max-width:45rem\)\{\.grid\{grid-template-columns:1fr/);
});
test("instrumentation par clic uniquement; liste blanche de source; suivi indépendante du lien", async () => {
  for (const [query, source] of [["?utm_source=instagram&utm_campaign=zenata_sejour&anything=example%40example.com","instagram"], ["?utm_source=weird%40example.com","autre"], ["","non-tague"]]) {
    const callbacks = {}, sent = [];
    const doc = {querySelectorAll: () => routes.map(([,label]) => ({dataset:{stayClick:label},addEventListener:(event,f)=>{assert.equal(event,"click"); callbacks[label]=f;}}))};
    vm.runInNewContext(js, {URLSearchParams, location:{search:query}, document:doc, fetch:(path,opts)=>{sent.push([path,opts]);return Promise.reject(new Error("offline"));}});
    assert.equal(sent.length,0);
    const e = {preventDefault:() => {throw Error("le CTA ne doit jamais annuler la navigation");}};
    callbacks["les-arenes-862"](e);
    await Promise.resolve();
    assert.equal(sent.length,1);
    const [path,opts]=sent[0];
    assert.equal(path,"/.netlify/functions/stay-outbound");
    assert.deepEqual(JSON.parse(opts.body),{logement:"les-arenes-862",source});
    assert.equal(opts.credentials,"omit");
    assert.equal(opts.referrerPolicy,"no-referrer");
  }
});
test("serveur : log d'un clic valide uniquement, rejette méthode, origine, identifiant ou payload inattendu", async () => {
  const before=console.log, output=[];
  console.log=(x)=>output.push(JSON.parse(x));
  try {
    const base={httpMethod:"POST",headers:{origin:"https://conciergeriezenata.com"},rawUrl:"https://conciergeriezenata.com/.netlify/functions/stay-outbound"};
    const get=(o)=>handler({...base,body:'{"logement":"studio-terrasse","source":"facebook"}',...o});
    assert.equal((await get({})).statusCode,204);
    assert.deepEqual(output,[{event:"airbnb_outbound_click",logement:"studio-terrasse",source:"facebook"}]);
    for(const [input,status] of [[{httpMethod:"GET"},405],[{headers:{origin:"https://example.org"}},403],[{body:'{"logement":"https://example.org","source":"facebook"}'},400],[{body:'{"logement":"studio-terrasse","source":"facebook","mail":"a@b.fr"}'},400],[{body:'{"logement":"studio-terrasse","source":"a@b.fr"}'},400],[{body:'broken'},400]]) assert.equal((await get(input)).statusCode,status);
    assert.equal(output.length,1);
  } finally {console.log=before;}
});
