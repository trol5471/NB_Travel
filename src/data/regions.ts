import type { Community, Region } from './model';

export const regionalSource = 'https://www.gnb.ca/en/topic/family-home-community/communty-local-gov/regional-service-commissions.html';
export const regions: Region[] = [
  { id:'northwest', name:'Northwest', nameFr:'Nord-Ouest', commission:'Northwest Regional Service Commission (RSC 1)', source:regionalSource },
  { id:'restigouche', name:'Restigouche', nameFr:'Restigouche', commission:'Restigouche Regional Service Commission (RSC 2)', source:regionalSource },
  { id:'chaleur', name:'Chaleur', nameFr:'Chaleur', commission:'Chaleur Regional Service Commission (RSC 3)', source:regionalSource },
  { id:'acadian-peninsula', name:'Acadian Peninsula', nameFr:'Péninsule acadienne', commission:'Acadian Peninsula Regional Service Commission (RSC 4)', source:regionalSource },
  { id:'greater-miramichi', name:'Greater Miramichi', nameFr:'Grand-Miramichi', commission:'Greater Miramichi Regional Service Commission (RSC 5)', source:regionalSource },
  { id:'kent', name:'Kent', nameFr:'Kent', commission:'Kent Regional Service Commission (RSC 6)', source:regionalSource },
  { id:'southeast', name:'Southeast', nameFr:'Sud-Est', commission:'Southeast Regional Service Commission (RSC 7)', source:regionalSource },
  { id:'kings', name:'Kings', nameFr:'Kings', commission:'Kings Regional Service Commission (RSC 8)', source:regionalSource },
  { id:'fundy', name:'Fundy', nameFr:'Fundy', commission:'Fundy Regional Service Commission (RSC 9)', source:regionalSource },
  { id:'southwest', name:'Southwest', nameFr:'Sud-Ouest', commission:'Southwest New Brunswick Service Commission (RSC 10)', source:regionalSource },
  { id:'capital', name:'Capital', nameFr:'Capitale', commission:'Capital Region Service Commission (RSC 11)', source:regionalSource },
  { id:'western-valley', name:'Western Valley', nameFr:'Vallée-de-l’Ouest', commission:'Western Valley Regional Service Commission (RSC 12)', source:regionalSource },
];

const source = regionalSource;
const group = (regionId:string, entries:[string,Community['kind']][]) => entries.map(([name,kind])=>({id:`${regionId}-${name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}`,name,regionId,kind,source}));
export const communities: Community[] = [
  ...group('northwest', [['Edmundston','city'],['Grand Falls','town'],['Saint-Léonard','town'],['Haut-Madawaska','community'],['Vallée-des-Rivières','community'],['Saint-Quentin','town'],['Drummond','village'],['Sainte-Anne-de-Madawaska','community'],['Rivière-Verte','community']]),
  ...group('restigouche', [['Campbellton','city'],['Dalhousie','town'],['Kedgwick','community'],['Atholville','village'],['Balmoral','village'],['Charlo','village'],['Eel River Crossing','village'],['Tide Head','village'],['Heron Bay','community'],['Bois-Joli','community']]),
  ...group('chaleur', [['Bathurst','city'],['Belledune','village'],['Jacquet River','community'],['Belle-Baie','community'],['Beresford','community'],['Petit-Rocher','community'],['Nigadoo','community'],['Pointe-Verte','village'],['Robertville','community']]),
  ...group('acadian-peninsula', [['Caraquet','town'],['Tracadie','town'],['Shippagan','town'],['Lamèque','town'],['Neguac','village'],['Bertrand','village'],['Bas-Caraquet','village'],['Paquetville','village'],['Grande-Anse','village'],['Le Goulet','village'],['Maisonnette','village'],['Saint-Isidore','community'],['Saint-Léolin','village'],['Pokemouche','community'],['Inkerman','community'],['Miscou Island','community']]),
  ...group('greater-miramichi', [['Miramichi','city'],['Doaktown','village'],['Blackville','village'],['Upper Miramichi','community'],['Miramichi River Valley','community'],['Alnwick','community'],['Rogersville','village'],['Renous-Quarryville','community']]),
  ...group('kent', [['Bouctouche','town'],['Richibucto','town'],['Rexton','village'],['Saint-Louis-de-Kent','village'],['Saint-Antoine','village'],['Sainte-Marie-de-Kent','community'],['Acadieville','community'],['Cap-de-Richibouctou','village'],['Cocagne','community']]),
  ...group('southeast', [['Moncton','city'],['Dieppe','city'],['Riverview','town'],['Shediac','town'],['Cap-Pelé','village'],['Sackville','town'],['Memramcook','community'],['Salisbury','village'],['Petitcodiac','village'],['Dorchester','community'],['Port Elgin','village'],['Beaubassin East','community'],['Three Rivers','community'],['Shediac Bridge-Shediac River','community']]),
  ...group('kings', [['Sussex','town'],['Belleisle Bay','community'],['Sussex Corner','village'],['Apohaqui','community'],['Butternut Valley','community'],['Valley Waters','community']]),
  ...group('fundy', [['Saint John','city'],['Rothesay','town'],['Quispamsis','town'],['Hampton','town'],['Grand Bay-Westfield','community'],['Hardings Point','community'],['Summerville','community'],['Gondola Point','community'],['Kennebecasis Island','community'],['Fundy-St. Martins','community'],['Norton','village'],['Greenwich','community']]),
  ...group('southwest', [['St. Stephen','town'],['Saint Andrews','town'],['St. George','town'],['Blacks Harbour','village'],['Letete','community'],['Deer Island','community'],['Grand Manan','community'],['North Head','community'],['Ingalls Head','community'],['White Head Island','community'],['Campobello Island','community'],['McAdam','village'],['Eastern Charlotte','community'],['Fundy Shores','community'],['West Isles','community']]),
  ...group('capital', [['Fredericton','city'],['Oromocto','town'],['New Maryland','community'],['Hanwell','community'],['Nackawic-Millville','community'],['Harvey','community'],['Gagetown','community'],['Lower Jemseg','community'],['Evandale','community'],['Fredericton Junction','village'],['Tracy','village'],['Grand Lake','community'],['Nashwaak','community'],['Central York','community'],['Arcadia','community']]),
  ...group('western-valley', [['Woodstock','town'],['Hartland','town'],['Florenceville-Bristol','town'],['Perth-Andover','village'],['Plaster Rock','village'],['Carleton North','community'],['Southern Victoria','community'],['Tobique Valley','community'],['Lakeland Ridges','community'],['Centreville','village']]),
];
