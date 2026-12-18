// Alimentele ieftine din care se fac meniurile.
// Valori medii la 100 g: k kcal, p proteine, cb carbohidrați, gr grăsimi. pr = lei/kg (estimare, final 2026).
// g = grupa folosită la înlocuiri, s = forma desenată pe farfurie, c = culoarea, u = grame pe bucată.

export type Group = 'cer' | 'car' | 'leg' | 'lac' | 'veg' | 'fru' | 'gra' | 'oil';
export type Shape =
  | '' | 'mound' | 'cottage' | 'bowl' | 'chunks' | 'meat' | 'egg' | 'beans' | 'shred' | 'sticks'
  | 'rings' | 'sauce' | 'mix' | 'pasta' | 'slice' | 'flakes' | 'fish' | 'apple' | 'orange'
  | 'banana' | 'berries' | 'dollop' | 'seeds';

export interface Food {
  n: string; k: number; p: number; cb: number; gr: number; pr: number;
  g: Group; s: Shape; c: string; u?: number; kw: string;
}

export const FOODS: Record<string, Food> = {
  ovaz: { n: 'Fulgi de ovăz', k: 370, p: 13, cb: 60, gr: 7, pr: 8, g: 'cer', s: 'mound', c: '#d9b98a', kw: 'ovaz fulgi terci' },
  gris: { n: 'Griș', k: 360, p: 10, cb: 73, gr: 1, pr: 7, g: 'cer', s: 'mound', c: '#f1e4c3', kw: 'gris' },
  orez: { n: 'Orez', k: 350, p: 7, cb: 78, gr: 0.7, pr: 8, g: 'cer', s: 'mound', c: '#f7f4ec', kw: 'orez' },
  malai: { n: 'Mălai', k: 360, p: 8, cb: 77, gr: 1.5, pr: 6, g: 'cer', s: 'mound', c: '#f3c94a', kw: 'malai mamaliga mamaliguta' },
  hrisca: { n: 'Hrișcă', k: 340, p: 13, cb: 70, gr: 3.4, pr: 15, g: 'cer', s: 'mound', c: '#9a6a40', kw: 'hrisca' },
  paste: { n: 'Paste', k: 355, p: 12, cb: 72, gr: 1.5, pr: 8, g: 'cer', s: 'pasta', c: '#f0c860', kw: 'paste' },
  paine: { n: 'Pâine integrală', k: 250, p: 9, cb: 43, gr: 3.5, pr: 13, g: 'cer', s: 'slice', c: '#b9824a', kw: 'paine' },
  cartofi: { n: 'Cartofi', k: 77, p: 2, cb: 17, gr: 0.1, pr: 3.5, g: 'cer', s: 'chunks', c: '#e8c66a', kw: 'cartofi cartof' },
  pui: { n: 'Piept de pui', k: 120, p: 23, cb: 0, gr: 2.5, pr: 32, g: 'car', s: 'meat', c: '#e6c39a', kw: 'pui piept carne' },
  pulpe: { n: 'Pulpe de pui dezosate', k: 160, p: 19, cb: 0, gr: 9, pr: 25, g: 'car', s: 'meat', c: '#b8743f', kw: 'pui pulpe carne' },
  ficat: { n: 'Ficăței de pui', k: 120, p: 17, cb: 1, gr: 5, pr: 15, g: 'car', s: 'meat', c: '#6e2a22', kw: 'ficat ficatei organe carne' },
  oua: { n: 'Ouă', k: 143, p: 12.6, cb: 0.7, gr: 9.5, pr: 18, g: 'car', s: 'egg', c: '#ffffff', u: 55, kw: 'ou oua omleta' },
  ton: { n: 'Ton în apă (conservă)', k: 110, p: 25, cb: 0, gr: 1, pr: 48, g: 'car', s: 'flakes', c: '#c9a98a', kw: 'ton peste' },
  sardine: { n: 'Sardine în ulei (conservă)', k: 200, p: 20, cb: 0, gr: 13, pr: 38, g: 'car', s: 'fish', c: '#8d9aa6', kw: 'sardine peste' },
  linte: { n: 'Linte uscată', k: 350, p: 24, cb: 52, gr: 1.5, pr: 11, g: 'leg', s: 'beans', c: '#b7652e', kw: 'linte leguminoase' },
  fasole: { n: 'Fasole uscată', k: 330, p: 22, cb: 48, gr: 1.5, pr: 12, g: 'leg', s: 'beans', c: '#efe6d6', kw: 'fasole leguminoase' },
  naut: { n: 'Năut uscat', k: 360, p: 19, cb: 61, gr: 6, pr: 13, g: 'leg', s: 'beans', c: '#e0b872', kw: 'naut leguminoase' },
  branza: { n: 'Brânză de vaci slabă', k: 100, p: 14, cb: 3.5, gr: 3.5, pr: 24, g: 'lac', s: 'cottage', c: '#fbfbf4', kw: 'branza lactate' },
  iaurt: { n: 'Iaurt 2%', k: 60, p: 4, cb: 5, gr: 2, pr: 10, g: 'lac', s: 'bowl', c: '#fbfbf8', kw: 'iaurt lactate' },
  chefir: { n: 'Chefir', k: 55, p: 3.3, cb: 4.5, gr: 2.5, pr: 9, g: 'lac', s: 'bowl', c: '#f6f6ef', kw: 'chefir lactate' },
  lapte: { n: 'Lapte 1,5%', k: 46, p: 3.3, cb: 4.8, gr: 1.5, pr: 7, g: 'lac', s: 'bowl', c: '#fffef9', kw: 'lapte lactate' },
  varza: { n: 'Varză albă', k: 25, p: 1.3, cb: 6, gr: 0.1, pr: 3, g: 'veg', s: 'shred', c: '#cfe3a0', kw: 'varza' },
  morcovi: { n: 'Morcovi', k: 41, p: 0.9, cb: 10, gr: 0.2, pr: 3.5, g: 'veg', s: 'sticks', c: '#f08a24', kw: 'morcov morcovi' },
  ceapa: { n: 'Ceapă', k: 40, p: 1.1, cb: 9, gr: 0.1, pr: 3.5, g: 'veg', s: 'rings', c: '#e9d3e6', kw: 'ceapa' },
  sfecla: { n: 'Sfeclă roșie', k: 43, p: 1.6, cb: 10, gr: 0.1, pr: 3.5, g: 'veg', s: 'chunks', c: '#8e1f43', kw: 'sfecla' },
  legume: { n: 'Legume congelate (amestec)', k: 50, p: 2.5, cb: 8, gr: 0.4, pr: 13, g: 'veg', s: 'mix', c: '#7cb342', kw: 'legume congelate mazare' },
  rosii: { n: 'Roșii în suc (conservă)', k: 30, p: 1.5, cb: 5, gr: 0.2, pr: 9, g: 'veg', s: 'sauce', c: '#d33a2a', kw: 'rosii tomate' },
  mere: { n: 'Mere', k: 52, p: 0.3, cb: 14, gr: 0.2, pr: 5, g: 'fru', s: 'apple', c: '#d8342c', kw: 'mar mere fructe' },
  banane: { n: 'Banane', k: 89, p: 1.1, cb: 23, gr: 0.3, pr: 7.5, g: 'fru', s: 'banana', c: '#f5d33f', kw: 'banana banane fructe' },
  portocale: { n: 'Portocale', k: 47, p: 0.9, cb: 12, gr: 0.1, pr: 7, g: 'fru', s: 'orange', c: '#f39a1e', kw: 'portocala portocale fructe' },
  fructe: { n: 'Fructe de pădure congelate', k: 45, p: 0.8, cb: 10, gr: 0.3, pr: 22, g: 'fru', s: 'berries', c: '#5b2a6e', kw: 'fructe padure afine' },
  carnetoc: { n: 'Carne tocată porc și vită', k: 250, p: 17, cb: 0, gr: 20, pr: 34, g: 'car', s: 'meat', c: '#8a4b3a', kw: 'carne tocata porc vita' },
  carnepui: { n: 'Carne tocată de pui', k: 150, p: 18, cb: 0, gr: 9, pr: 26, g: 'car', s: 'meat', c: '#d9a77f', kw: 'carne tocata pui' },
  sunca: { n: 'Șuncă presată', k: 115, p: 16, cb: 2, gr: 5, pr: 38, g: 'car', s: 'slice', c: '#e8a0a0', kw: 'sunca carne' },
  merluciu: { n: 'File de merluciu congelat', k: 90, p: 17, cb: 0, gr: 2, pr: 32, g: 'car', s: 'fish', c: '#e9e4d8', kw: 'merluciu peste' },
  cascaval: { n: 'Cașcaval', k: 350, p: 25, cb: 1, gr: 27, pr: 42, g: 'lac', s: 'chunks', c: '#f6d36b', kw: 'cascaval branza lactate' },
  telemea: { n: 'Telemea de vacă', k: 270, p: 17, cb: 1, gr: 22, pr: 30, g: 'lac', s: 'cottage', c: '#fbfbf4', kw: 'telemea branza lactate' },
  smantana: { n: 'Smântână 12%', k: 135, p: 3, cb: 4, gr: 12, pr: 16, g: 'gra', s: 'dollop', c: '#fbf8ee', kw: 'smantana lactate' },
  painealba: { n: 'Pâine albă', k: 260, p: 8.5, cb: 50, gr: 3, pr: 8, g: 'cer', s: 'slice', c: '#d9a865', kw: 'paine' },
  mazare: { n: 'Mazăre congelată', k: 80, p: 5, cb: 13, gr: 0.4, pr: 12, g: 'veg', s: 'beans', c: '#7cb342', kw: 'mazare' },
  rosiiP: { n: 'Roșii proaspete', k: 18, p: 0.9, cb: 3.9, gr: 0.2, pr: 10, g: 'veg', s: 'sauce', c: '#e0402e', kw: 'rosii tomate' },
  ulei: { n: 'Ulei de floarea-soarelui', k: 884, p: 0, cb: 0, gr: 100, pr: 9, g: 'oil', s: '', c: '', kw: 'ulei' },
  untar: { n: 'Unt de arahide', k: 600, p: 25, cb: 20, gr: 50, pr: 32, g: 'gra', s: 'dollop', c: '#b0773c', kw: 'unt arahide' },
  arahide: { n: 'Arahide prăjite', k: 570, p: 26, cb: 16, gr: 49, pr: 22, g: 'gra', s: 'beans', c: '#c98d4c', kw: 'arahide alune' },
  seminte: { n: 'Semințe de floarea-soarelui', k: 580, p: 21, cb: 20, gr: 51, pr: 15, g: 'gra', s: 'seeds', c: '#5d5a52', kw: 'seminte' },
};

// Ce grupe se pot înlocui între ele (carne → leguminoase sau lactate etc.)
export const CROSS: Partial<Record<Group, Group[]>> = { car: ['leg', 'lac'], leg: ['car'], lac: ['car'], fru: ['veg'], gra: ['lac'] };

export type Slot = 'mic' | 'pranz' | 'cina' | 'gust';
export type Template = [string, [string, number][]];

export const TEMPLATES: Record<Slot, Template[]> = {
  mic: [
    ['Omletă cu cașcaval și pâine', [['oua', 165], ['cascaval', 30], ['painealba', 60], ['ulei', 5]]],
    ['Sandviș cu șuncă, cașcaval și roșie', [['painealba', 80], ['sunca', 50], ['cascaval', 25], ['rosiiP', 100]]],
    ['Ochiuri cu telemea și roșii', [['oua', 110], ['telemea', 50], ['rosiiP', 150], ['painealba', 50], ['ulei', 5]]],
    ['Iaurt cu fulgi de ovăz și banană', [['iaurt', 250], ['ovaz', 40], ['banane', 100]]],
    ['Mămăliguță cu brânză și smântână', [['malai', 70], ['telemea', 50], ['smantana', 40]]],
    ['Brânză de vaci cu smântână și pâine', [['branza', 200], ['smantana', 30], ['painealba', 50], ['rosiiP', 100]]],
  ],
  pranz: [
    ['Ciorbă de pui cu legume și pâine', [['pulpe', 120], ['cartofi', 150], ['morcovi', 80], ['ceapa', 50], ['smantana', 30], ['painealba', 60]]],
    ['Pilaf cu pui și salată de varză', [['orez', 80], ['pulpe', 150], ['morcovi', 60], ['ceapa', 50], ['ulei', 10], ['varza', 150]]],
    ['Mâncare de mazăre cu pui', [['mazare', 250], ['pulpe', 130], ['ceapa', 50], ['rosii', 100], ['ulei', 10], ['painealba', 50]]],
    ['Piept de pui la grătar cu piure și salată de varză', [['pui', 170], ['cartofi', 300], ['lapte', 50], ['varza', 150], ['ulei', 8]]],
    ['Ciorbă de perișoare cu pâine', [['carnetoc', 120], ['orez', 25], ['cartofi', 100], ['morcovi', 60], ['ceapa', 50], ['rosii', 100], ['painealba', 60]]],
    ['Tocăniță de pui cu mămăliguță', [['pulpe', 150], ['ceapa', 80], ['rosii', 150], ['ulei', 8], ['malai', 60]]],
  ],
  cina: [
    ['Paste cu carne tocată și sos de roșii', [['paste', 80], ['carnetoc', 100], ['rosii', 150], ['ceapa', 40], ['cascaval', 15]]],
    ['Chiftele cu piure și salată de varză', [['carnetoc', 130], ['cartofi', 250], ['lapte', 50], ['ulei', 10], ['varza', 120]]],
    ['Ouă ochiuri cu cartofi la cuptor și salată de roșii', [['oua', 110], ['cartofi', 250], ['ulei', 10], ['rosiiP', 150]]],
    ['Merluciu la cuptor cu orez și legume', [['merluciu', 180], ['orez', 60], ['legume', 200], ['ulei', 8]]],
    ['Chiftele de pui cu orez și salată', [['carnepui', 150], ['orez', 60], ['ulei', 8], ['rosiiP', 150], ['varza', 100]]],
    ['Omletă cu legume și telemea', [['oua', 165], ['legume', 150], ['telemea', 30], ['painealba', 50], ['ulei', 5]]],
  ],
  gust: [
    ['Iaurt cu banană', [['iaurt', 200], ['banane', 100]]],
    ['Un măr și o mână de arahide', [['mere', 180], ['arahide', 25]]],
    ['Sandviș cu telemea', [['painealba', 50], ['telemea', 30], ['rosiiP', 80]]],
    ['2 ouă fierte și o roșie', [['oua', 110], ['rosiiP', 150]]],
    ['Brânză de vaci cu banană', [['branza', 150], ['banane', 100]]],
    ['O portocală și un iaurt', [['portocale', 180], ['iaurt', 150]]],
  ],
};

export const SLOT_NAME: Record<Slot, string> = { mic: 'Mic dejun', pranz: 'Prânz', cina: 'Cină', gust: 'Gustare' };

export type GoalId = 'cut' | 'keep' | 'gain' | 'musc';
export const GOALS: Record<GoalId, { t: string; h: string; d: string; plate: [string, number][] }> = {
  cut: { t: 'Slăbire', h: 'Slăbești fără foame', d: 'Deficit mic, fără să flămânzești.', plate: [['pui', 150], ['cartofi', 200], ['varza', 150]] },
  keep: { t: 'Menținere', h: 'Îți menții greutatea', d: 'Mănânci cât arzi, cu proteină destulă.', plate: [['orez', 70], ['pulpe', 120], ['legume', 150]] },
  gain: { t: 'Îngrășare', h: 'Iei în greutate sănătos', d: 'Surplus sănătos, din mese în plus.', plate: [['paste', 90], ['carnetoc', 100], ['rosii', 150]] },
  musc: { t: 'Masă musculară', h: 'Construiești masă musculară', d: 'Surplus mic și multă proteină.', plate: [['oua', 165], ['cascaval', 40], ['painealba', 60]] },
};

export const ACTIVITY: { v: number; t: string; d: string }[] = [
  { v: 1.2, t: 'Puțin', d: 'Stai mult, aproape fără mișcare.' },
  { v: 1.375, t: 'Ușor activ', d: 'Mers zilnic sau sport de 1-3 ori pe săptămână.' },
  { v: 1.55, t: 'Activ', d: 'Sport de 3-5 ori pe săptămână.' },
  { v: 1.725, t: 'Foarte activ', d: 'Muncă fizică sau sport zilnic.' },
];

export const SWAPS: [string, string, string][] = [
  ['Somon', 'Macrou sau sardine la conservă', 'Aceiași acizi grași omega-3, la o fracțiune din preț.'],
  ['Quinoa, bulgur de import', 'Hrișcă, ovăz, orez', 'Carbohidrați la fel de buni, de 3-5 ori mai ieftini.'],
  ['Proteină pudră', 'Brânză de vaci, ouă, iaurt', 'Aceeași proteină, plus calciu, fără shake-uri.'],
  ['Avocado', 'Semințe de floarea-soarelui sau arahide', 'Grăsimi bune, cu o lingură în loc de un fruct scump.'],
  ['Fructe de pădure proaspete', 'Fructe congelate sau mere de sezon', 'Aceleași vitamine, fără să le arunci după două zile.'],
  ['Năut și fasole la conservă', 'Leguminoase uscate, fierte acasă', 'Cam o treime din preț pe porție.'],
  ['Piept de pui', 'Pulpe dezosate, ficăței, ouă', 'Proteină completă la preț mai mic.'],
  ['Gustări „fit” la pachet', 'Morcovi, mere, ouă fierte', 'Sățioase, fără zahăr ascuns, mult mai ieftine.'],
];
