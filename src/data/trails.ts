import { operatorOf, stopName } from "./transport";
import type { Lang } from "../i18n/strings";

/** Map pin colour for outer trails (other trails keep Leaflet's blue pin); the "Outer trail" badge uses it too. */
export const OUTER_PIN = "#3a9a4a";

/** Location subsections, in the order they appear. Empty ones are skipped. */
export const areas = [
  "Porto",
  "Matosinhos",
  "Maia",
  "Gondomar",
  "Gaia",
  "Valongo",
  "Trofa",
  "Paredes",
  "Santa Maria da Feira",
  "Ovar",
  "Estarreja",
  "Vizela",
  "Sever do Vouga",
] as const;

export type Area = (typeof areas)[number];

/** Card colour per municipality: a stripe along the top of the card, a light tint behind its text, and a dot by the section heading. */
export const AREA_COLORS: Record<Area, string> = {
  Porto: "#2f6fb0",
  Matosinhos: "#1f9a9a",
  Maia: "#d08a1e",
  Gondomar: "#8a5cc2",
  Gaia: "#c2453d",
  Valongo: "#b0457a",
  Trofa: "#b89a1c",
  Paredes: "#8b5a3c",
  "Santa Maria da Feira": "#e06c2b",
  Ovar: "#3fa7d6",
  Estarreja: "#4f5bbf",
  Vizela: "#5a6f7a",
  "Sever do Vouga": "#7a8f2e",
};

export type Trail = {
  id: string;
  name: string;
  /** Portuguese name; leave out to use the English one. Start and end are translated through placesPt below. */
  namePt?: string;
  /** Short text shown under the photo in the full-screen viewer; leave out for none. */
  description?: string;
  /** Portuguese description; leave out to use the English one. */
  descriptionPt?: string;
  /** Leave out until known; the card then shows no start line. */
  start?: string;
  /** Where the trail ends; leave out for a circular trail, or when unknown (no end line is shown). */
  end?: string;
  circular?: boolean;
  landmarks: string[];
  /** Pin position on the map: [latitude, longitude] of the start. Leave out for no pin. */
  position?: [number, number];
  /** Which location subsection it goes under. */
  area?: Area;
  /** true keeps the trail (and its photos) in the data but leaves it off the page and map. */
  hidden?: boolean;
  /** true for trails further out (beyond Porto's neighbouring municipalities, or harder to reach by public transport); the card and map popup show an "Outer trail" badge and the pin is green. */
  outer?: boolean;
  /** true for walks that run as events (bookings, tickets or set opening days); listed under "Events" after the walks. */
  event?: boolean;
};

// Start-point coordinates, from OpenStreetMap.
const CAMPANHA: [number, number] = [41.15073, -8.58564];
const CAROLINA_MICHAELIS: [number, number] = [41.15856, -8.6219];
const HEROISMO: [number, number] = [41.14652, -8.59304];
const ESPOSADE: [number, number] = [41.21603, -8.65456];
const SAO_BENTO: [number, number] = [41.14469, -8.61079]; // São Bento metro station, Porto
const PALMILHEIRA: [number, number] = [41.20226, -8.5569];
const PARQUE_MAIA: [number, number] = [41.22913, -8.62658];
const ISMAI: [number, number] = [41.26886, -8.61543];
const PRACA_DO_IMPERIO: [number, number] = [41.1556, -8.67127];
const MANUEL_LEAO: [number, number] = [41.11064, -8.60003];
const GENERAL_TORRES: [number, number] = [41.12686, -8.60586]; // General Torres metro station, Vila Nova de Gaia (check this)
const D_JOAO_II: [number, number] = [41.11966, -8.60609]; // D. João II metro station, Vila Nova de Gaia
const RAMALDE: [number, number] = [41.17297, -8.64185]; // Ramalde metro station, Porto
const GONDOMAR_SOUTO: [number, number] = [41.1366, -8.53077];
const FANZERES: [number, number] = [41.17127, -8.54278];
// Best matches found on OpenStreetMap; check these.
const MUSAS: [number, number] = [41.15522, -8.60659]; // Empreendimento das Musas, Fontinha
const QUINTA_SALGUEIROS: [number, number] = [41.16551, -8.58442]; // Antiga Quinta de Salgueiros, Campanhã
const VILLAR_D_ALLEN: [number, number] = [41.1438, -8.5714]; // Quinta de Villar d'Allen, Campanhã
const PARQUE_BIOLOGICO: [number, number] = [41.09944, -8.56067]; // Parque Biológico de Gaia, Avintes
const QUINTA_CONCEICAO: [number, number] = [41.19489, -8.68649]; // Quinta da Conceição entrance, Leça da Palmeira
const SERRA_DE_CANELAS: [number, number] = [41.0771, -8.59365]; // Serra de Canelas, Vila Nova de Gaia
const MOINHOS_DE_JANCIDO: [number, number] = [41.09506, -8.48354]; // Trilho dos Moinhos de Jancido, Gondomar
const ALVURA_PARK: [number, number] = [41.21138, -8.59197]; // Parque Fluvial de Alvura, Milheirós, Maia
const MONTE_XISTO: [number, number] = [41.2015, -8.6698]; // Monte Xisto bus stop, Guifões, Matosinhos
const SANATORIO_VALONGO: [number, number] = [41.17941, -8.50901]; // Sanatório de Valongo ruins, Monte Montalto
const TROFA_RIVERSIDE: [number, number] = [41.33617, -8.55894]; // Parque de Nossa Senhora das Dores, by the River Ave, Trofa
const VALONGO_STATION: [number, number] = [41.18825, -8.48727]; // Valongo train station, by the Serras de Valongo
const CETE_STATION: [number, number] = [41.17151, -8.35543]; // Cete train station, Paredes
const RIO_UIMA: [number, number] = [40.9764, -8.50552]; // Parque das Ribeiras do Uíma, Lobão, Santa Maria da Feira
const FERVENCA: [number, number] = [41.35347, -8.58198]; // Fervença, Ribeirão (Famalicão), just north of Trofa
const MIDOES: [number, number] = [41.11397, -8.4742]; // Midões hamlet, Foz do Sousa e Covelo, Gondomar
const BOAVISTA: [number, number] = [41.15897, -8.62927]; // Rotunda da Boavista (Casa da Música metro), Porto
const ESMORIZ_STATION: [number, number] = [40.95785, -8.62714]; // Esmoriz train station, Ovar, near the Barrinha de Esmoriz boardwalks
const VIZELA_STATION: [number, number] = [41.37909, -8.31237]; // Vizela train station, Caldas de Vizela
const SALREU_STATION: [number, number] = [40.72886, -8.56487]; // Salreu train station, Estarreja, for the BioRia trails
const POCO_DE_SANTIAGO: [number, number] = [40.69926, -8.3757]; // Ponte do Poço de Santiago, Pessegueiro do Vouga, Sever do Vouga
const HOSPITAL_SAO_JOAO: [number, number] = [41.18323, -8.60227]; // Hospital São João metro station, Asprela, Porto

const allTrails: Trail[] = [
  {
    id: "hills-of-porto",
    name: "The Hills of Porto",
    namePt: "As Colinas do Porto",
    area: "Porto",
    start: "Carolina Michaëlis metro station",
    end: "Campanhã metro station",
    landmarks: [],
    position: CAROLINA_MICHAELIS,
    description:
      "A walk over several of Porto's hills: Monte Pedral, Cativo, Lapa, Tadeu and Bela Vista.",
    descriptionPt:
      "Um caminho sobre diferentes colinas do Porto: Monte Pedral, Cativo, Lapa, Tadeu e Bela Vista.",
  },
  {
    id: "hillside-of-valbom",
    name: "The Hillside of Valbom",
    namePt: "A Encosta de Valbom",
    area: "Gondomar",
    start: "Campanhã metro station",
    circular: true,
    landmarks: [],
    position: CAMPANHA,
    description:
      "A walk along the hillside of Valbom, past neighbourhoods and a fishermen's chapel, lanes between farms and a scene that looks almost apocalyptic, ending with a view over the Douro at the church of Valbom.",
    descriptionPt:
      "Um caminho pela encosta de Valbom, passando por bairros e uma capela de pescadores, caminhos entre quintas e um cenário que parece apocalíptico, terminando com uma vista sobre o Douro na igreja de Valbom.",
  },
  {
    id: "former-line-of-alfandega",
    name: "The Old Alfândega Railway",
    namePt: "O Antigo Ramal da Alfândega",
    area: "Porto",
    start: "Heroísmo metro station",
    end: "Campanhã metro station",
    landmarks: [],
    position: HEROISMO,
    description:
      "A walk along the old Alfândega railway branch, through the Nova Sintra neighbourhood and the Águas do Porto park, with a view of the entrance to the D. Maria Pia bridge.",
    descriptionPt:
      "Um caminho pelo antigo ramal da Alfândega, pelo bairro de Nova Sintra e pelo parque das Águas do Porto, com uma vista sobre a entrada da ponte D. Maria Pia.",
  },
  {
    id: "leca-river-missing-trail",
    name: "The Missing Leça River Trail",
    namePt: "O Trilho Perdido do Rio Leça",
    area: "Matosinhos",
    start: "Esposade metro station",
    end: "Senhor de Matosinhos metro station",
    landmarks: [],
    position: ESPOSADE,
    outer: true,
    description:
      "There's still a path beside the Leça river that hasn't been turned into a cycle lane, and you can walk it as a trail, past painted ruins, an ancient hill fort and a vanished bridge, with views of the Port of Leixões.",
    descriptionPt:
      "Ainda existe um caminho ao lado do rio Leça que não foi convertido em ciclovia, mas é possível percorrê-lo a pé como um trilho, com umas ruínas pintadas, um castro antigo, uma ponte desaparecida e vista para o Porto de Leixões.",
  },
  {
    id: "rio-febros-trail",
    name: "The Febros River Trail",
    namePt: "O Percurso do Rio Febros",
    area: "Gaia",
    start: "São Bento metro station",
    end: "UNIR bus (Parque Biológico de Gaia)",
    landmarks: [],
    position: SAO_BENTO,
    outer: true,
    description:
      "A walk along the Febros, a tributary of the Douro; before the dams were built, the Douro reached into this valley. We pass farms, mills and unlicensed houses on the riverbanks, ending in Avintes at the Gaia Biological Park.",
    descriptionPt:
      "Um caminho pelo rio Febros, que é um afluente do rio Douro; antes das barragens, o Douro entrava neste vale. Aqui passamos por uma zona de quintas, moinhos e casas clandestinas nas encostas do rio, terminando em Avintes, no Parque Biológico de Gaia.",
  },
  {
    id: "azevedo-yellow-walk",
    name: "Azevedo and Bonjoia",
    namePt: "Bonjoia e Azevedo",
    area: "Porto",
    start: "Campanhã metro station",
    circular: true,
    landmarks: [],
    position: CAMPANHA,
    description:
      "Azevedo is one of Porto's forgotten places, now being revived with a yellow walkway. We start by exploring Monte da Bela, looking over the Douro, go into Quinta de Bonjoia, then follow the Tinto river to Freixo; from there we explore Azevedo's yellow path and return through the Parque Oriental.",
    descriptionPt:
      "Azevedo é um dos lugares esquecidos do Porto que está a ser revitalizado com um passeio amarelo. Começamos por explorar o Monte da Bela, com vista para o Douro, entramos na Quinta de Bonjoia e depois seguimos o rio Tinto até ao Freixo; daí exploramos o caminho amarelo de Azevedo e voltamos pelo Parque Oriental.",
  },
  {
    id: "azevedo-old-paths",
    name: "Azevedo and the Old Paths",
    namePt: "Azevedo e os Caminhos Antigos",
    area: "Porto",
    start: "Campanhã metro station",
    circular: true,
    landmarks: [],
    position: CAMPANHA,
    description:
      "We start on the lanes between the farms of Quinta da Revolta and explore another part of Azevedo, reaching Ponte do Gato through a forest; we return through the Parque Oriental.",
    descriptionPt:
      "Começamos pelos caminhos entre quintas da Quinta da Revolta e exploramos outra zona de Azevedo, chegando ao lugar da Ponte do Gato através de uma floresta; voltamos pelo Parque Oriental.",
  },
  {
    id: "lipor-hill",
    name: "LIPOR Hill",
    namePt: "Monte da LIPOR",
    area: "Maia",
    start: "Palmilheira train station",
    circular: true,
    landmarks: [],
    position: PALMILHEIRA,
    description:
      "A walk over LIPOR hill, an old buried landfill turned into a park, with views over four municipalities of the Porto area and a stretch beside the Tinto river and cornfields.",
    descriptionPt:
      "Um caminho pelo monte da LIPOR, uma antiga lixeira enterrada e convertida num parque, com vista para quatro concelhos da área do Porto e com um percurso ao lado do rio Tinto e de campos de milho.",
  },
  {
    id: "ecocaminho-da-maia",
    name: "Ecocaminho da Maia",
    area: "Maia",
    start: "Parque Maia metro station",
    end: "Castêlo da Maia metro station",
    landmarks: [],
    position: PARQUE_MAIA,
    description:
      "Before the Maia metro, there was the old railway line to Guimarães, now turned into an eco-path that ends at Castêlo da Maia, with a detour through Quinta dos Cónegos and part of the Leça river trail.",
    descriptionPt:
      "Antes de haver o metro da Maia, havia a antiga linha para Guimarães, que foi convertida num ecocaminho que termina no Castêlo da Maia, com um desvio pela Quinta dos Cónegos e uma parte do percurso do rio Leça.",
  },
  {
    id: "avioso-park",
    name: "Avioso Park",
    namePt: "Parque de Avioso",
    area: "Maia",
    start: "ISMAI metro station",
    circular: true,
    landmarks: [],
    position: ISMAI,
    description:
      "From ISMAI station you can walk to Avioso Park, along a path past farms and old houses.",
    descriptionPt:
      "Da estação do ISMAI é possível chegar a pé ao Parque do Avioso, através de um caminho que passa por quintas e casas antigas.",
  },
  {
    id: "fields-of-foz",
    name: "The Fields of Foz",
    namePt: "Os Campos da Foz",
    area: "Porto",
    start: "Praça do Império metrobus station",
    circular: true,
    landmarks: [],
    position: PRACA_DO_IMPERIO,
    description:
      "Right in the middle of Foz there's a path through farm fields that once had a railway line, and a hill that was a battlefield in the Liberal Wars. We go through a tunnel of that old railway and through the Foz Velha area.",
    descriptionPt:
      "Em plena Foz existe um caminho de campos agrícolas que já teve uma linha de comboio, e um monte que foi campo de batalha das Guerras Liberais. Passamos por um túnel dessa antiga linha de comboio e pela zona da Foz Velha.",
  },
  {
    id: "tgv-could-have-been",
    name: "The Laborim Allotments",
    namePt: "Hortas de Laborim",
    area: "Gaia",
    start: "Manuel Leão metro station",
    end: "Santo Ovídio metro station",
    landmarks: [],
    position: MANUEL_LEAO,
    description:
      "Here we explore the area where the high-speed railway (TGV) was going to be built: fields full of vegetable plots and a few farms. You can also climb Monte da Virgem for a fantastic view over the Douro.",
    descriptionPt:
      "Aqui exploramos a zona onde iria ser construído o TGV, uns campos cheios de hortas e algumas quintas. Também é possível subir ao Monte da Virgem e ter uma vista fantástica sobre o Douro.",
  },
  {
    id: "archeira-ribeira-and-the-woods",
    name: "Archeira Ribeira and the Woods",
    namePt: "A Ribeira da Archeira e os Bosques",
    area: "Gondomar",
    start: "STCP Gondomar (Souto)",
    end: "Campanhã metro station",
    landmarks: [],
    position: GONDOMAR_SOUTO,
    description:
      "A walk along the Archeira stream, with a detour into the nearby woods; after reaching Gramido, we head back along the Douro to Porto.",
    descriptionPt:
      "Um caminho pela Ribeira da Archeira, com um desvio para uns bosques da zona; depois de chegarmos a Gramido, voltamos ao lado do rio Douro até ao Porto.",
  },
  {
    id: "mount-castro-and-river-torto",
    name: "Mount Castro and the Torto River",
    namePt: "O Monte Castro e o Rio Torto",
    area: "Gondomar",
    start: "Fânzeres metro station",
    end: "STCP Gondomar (Souto)",
    landmarks: [],
    position: FANZERES,
    description:
      "Here we climb Monte Castro, with a fantastic view over Porto, then follow the Torto river boardwalks to Tardinhade, ending at the Carvalhal de Fânzeres.",
    descriptionPt:
      "Aqui subimos ao Monte Castro, com uma vista fantástica sobre o Porto, e depois passamos pelos passadiços do Rio Torto até ao lugar de Tardinhade, acabando no Carvalhal de Fânzeres.",
  },
  {
    id: "quebrantoes-paths",
    name: "The Quebrantões Paths",
    namePt: "Os Caminhos de Quebrantões",
    area: "Gaia",
    start: "Heroísmo metro station",
    end: "Jardim do Morro metro station",
    landmarks: [],
    position: HEROISMO,
    description:
      "We pass through the Quebrantões neighbourhood and out to open ground where the railway to the Maria Pia bridge used to run, explore abandoned buildings and go down to the river.",
    descriptionPt:
      "Passamos pelo bairro de Quebrantões e vamos a um descampado por onde passava a linha até à ponte Maria Pia, exploramos construções abandonadas e descemos até ao rio.",
  },
  {
    id: "romantic-path",
    name: "Romantic Path",
    namePt: "Caminho Romântico",
    area: "Porto",
    start: "Boavista metro station",
    end: "STCP 500",
    landmarks: [],
    position: BOAVISTA,
    description:
      "We walk Porto's Romantic Path, past Quinta da Macieirinha and Casa Tait, into old Massarelos and on towards the Santa Catarina viewpoint, where you can add a visit to the Botanical Garden or Pasteleira Park.",
    descriptionPt:
      "Visitamos o Caminho Romântico do Porto, passando pela Quinta da Macieirinha e pela Casa Tait, entrando na zona antiga de Massarelos e caminhando em direção ao Miradouro de Santa Catarina, onde se pode complementar com uma ida ao Jardim Botânico ou ao Parque da Pasteleira.",
  },
  {
    id: "around-requesende",
    name: "Around Requesende",
    namePt: "À Volta de Requesende",
    area: "Porto",
    start: "Ramalde metro station",
    circular: true,
    landmarks: [],
    position: RAMALDE,
    description:
      "We walk beside the Ribeira da Granja stream around Requesende and explore the places nearby.",
    descriptionPt:
      "Caminhámos ao lado da Ribeira da Granja, na zona de Requesende, e explorámos os locais à volta.",
  },
  {
    id: "asprela-to-picoutos",
    name: "From Asprela to Picoutos",
    namePt: "Da Asprela aos Picoutos",
    area: "Matosinhos",
    start: "Hospital São João metro station",
    end: "STCP 600 (Abel Salazar)",
    landmarks: [],
    position: HOSPITAL_SAO_JOAO,
    description:
      "We start in Asprela Park and walk to Picoutos Park, past farm fields and country lanes.",
    descriptionPt:
      "Começamos no Parque da Asprela e caminhamos até ao Parque dos Picoutos, passando por campos agrícolas e ruas rurais.",
  },

  // Events (listed in their own section, after the walks)
  {
    id: "hortas-do-musas",
    name: "Hortas do Musas",
    area: "Porto",
    start: "Trindade metro station",
    circular: true,
    landmarks: [],
    position: MUSAS,
    event: true,
    description:
      "A walk through the Musas allotments, which only open on some Saturdays and may not be around for much longer.",
    descriptionPt:
      "Um caminho pelas Hortas do Musas, que só estão abertas alguns sábados e poderão ter os dias contados.",
  },
  {
    id: "quinta-dos-salgueiros",
    name: "Quinta dos Salgueiros",
    area: "Porto",
    start: "Estádio do Dragão metro station",
    circular: true,
    landmarks: [],
    position: QUINTA_SALGUEIROS,
    event: true,
    description:
      "A walk through Quinta dos Salgueiros, which is under works to open fully to the public.",
    descriptionPt:
      "Um caminho pela Quinta dos Salgueiros, que está em obras para abrir totalmente ao público.",
  },
  {
    id: "villar-d-allen",
    name: "Villar d'Allen",
    area: "Porto",
    start: "Campanhã metro station",
    circular: true,
    landmarks: [],
    position: VILLAR_D_ALLEN,
    event: true,
    description:
      "A walk through Quinta de Villar d'Allen, which offers guided tours by appointment.",
    descriptionPt:
      "Um caminho pela Quinta de Villar d'Allen, onde há visitas guiadas por marcação prévia.",
  },
  {
    id: "biological-park",
    name: "Gaia Biological Park",
    namePt: "Parque Biológico de Gaia",
    area: "Gaia",
    start: "D. João II metro station",
    circular: true,
    landmarks: [],
    position: PARQUE_BIOLOGICO,
    event: true,
    description:
      "A walk through the Gaia Biological Park, a sanctuary full of birds, animals and plants, with paid entry and limited opening hours.",
    descriptionPt:
      "Um caminho pelo Parque Biológico de Gaia, um santuário cheio de pássaros, animais e plantas, com entrada paga e horários limitados.",
  },
  {
    id: "blackberry-picking",
    name: "Blackberry Picking",
    namePt: "Apanha de Amoras",
    area: "Gaia",
    start: "General Torres metro station",
    circular: true,
    landmarks: [],
    position: GENERAL_TORRES,
    event: true,
    description:
      "Blackberry picking around Quebrantões, where the old railway line used to run.",
    descriptionPt:
      "Apanha de amoras na zona de Quebrantões, onde passava a antiga linha de comboio.",
  },
  {
    id: "porto-open-house-2026",
    name: "Porto Open House 2026",
    area: "Porto",
    start: "Campanhã metro station",
    circular: true,
    landmarks: [],
    position: CAMPANHA,
    event: true,
    description:
      "In this edition of Porto Open House we visited Quinta do Mitra, the Gato housing development, the Pires de Lima school, the rooftop of the STOP shopping centre, Quinta de São Gens, the Monchique Convent, the Abrigo dos Pequeninos and the M-ODU construction works.",
    descriptionPt:
      "Nesta edição do Porto Open House foi possível visitar a Quinta do Mitra, o empreendimento do Gato, a escola Pires de Lima, ir ao telhado do centro comercial STOP, a Quinta de São Gens, o Convento de Monchique, o Abrigo dos Pequeninos e as obras do M-ODU.",
  },
  {
    id: "zoo-santo-inacio-lights",
    name: "Light Figures at Santo Inácio Zoo",
    namePt: "Figuras de Luz no Zoo de Santo Inácio",
    area: "Gaia",
    start: "D. João II metro station",
    circular: true,
    landmarks: [],
    position: D_JOAO_II,
    event: true,
    description:
      "We went to see the light figures at Santo Inácio Zoo, after dark.",
    descriptionPt:
      "Fomos ver as figuras de luz no Zoo de Santo Inácio, durante o período noturno.",
  },
  {
    id: "firefly-night",
    name: "Firefly Night",
    namePt: "Noite dos Pirilampos",
    area: "Porto",
    start: "Campanhã metro station",
    circular: true,
    landmarks: [],
    position: CAMPANHA,
    event: true,
    description:
      "We went to watch fireflies at night around Noeda, near Campanhã station, on an outing organised by the Soalheira association.",
    descriptionPt:
      "Fomos observar pirilampos à noite na zona da Noeda, ao pé da estação de Campanhã, promovido pela associação da Soalheira.",
  },
  {
    id: "uima-christmas-night",
    name: "Christmas Night on the Uíma River",
    namePt: "Natal à Noite no Rio Uíma",
    area: "Santa Maria da Feira",
    landmarks: [],
    event: true,
    description:
      "We went back to the Uíma river at night to see the Christmas lights around Caldas de São Jorge.",
    descriptionPt:
      "Voltámos ao rio Uíma à noite para ver as luzes de Natal na zona das Caldas de São Jorge.",
  },
  {
    id: "poco-de-santiago-lights",
    name: "Lights of Poço de Santiago",
    namePt: "Luzes do Poço de Santiago",
    area: "Sever do Vouga",
    landmarks: [],
    position: POCO_DE_SANTIAGO,
    outer: true,
    event: true,
    description:
      "Christmas lights on the old Poço de Santiago bridge over the River Vouga, in Sever do Vouga, with a steam train of light.",
    descriptionPt:
      "Luzes de Natal na antiga ponte do Poço de Santiago, sobre o rio Vouga, em Sever do Vouga, com um comboio a vapor de luz.",
  },
  {
    id: "associacao-soalheira",
    name: "Noeda and the Soalheira Association",
    namePt: "Noeda e Associação Soalheira",
    area: "Porto",
    start: "Campanhã metro station",
    circular: true,
    landmarks: [],
    position: CAMPANHA,
    event: true,
    description:
      "We visited the Soalheira association, which is fighting for survival because of the high-speed rail (TGV) project and may not be around for much longer.",
    descriptionPt:
      "Visitámos a associação da Soalheira, que luta pela sobrevivência por causa do projeto do TGV e poderá ter os dias contados.",
  },
  {
    id: "leca-quinta-da-conceicao",
    name: "Leça Quinta da Conceição",
    namePt: "Quinta da Conceição, Leça",
    area: "Matosinhos",
    start: "Mercado (Matosinhos) metro station",
    circular: true,
    landmarks: [],
    position: QUINTA_CONCEICAO,
    description:
      "A walk through Quinta da Conceição in Leça and the Quinta de Santiago Museum, which has set opening hours.",
    descriptionPt:
      "Um caminho pela Quinta da Conceição, em Leça, e pelo Museu Quinta de Santiago, que tem horário de abertura.",
  },

  // Outer trails (further out; shown with an "Outer trail" badge and a green pin)
  {
    id: "canelas-mountain",
    name: "Canelas Mountain",
    namePt: "Serra de Canelas",
    area: "Gaia",
    start: "UNIR bus (N1)",
    circular: true,
    landmarks: [],
    position: SERRA_DE_CANELAS,
    outer: true,
    description:
      "A walk over the Serra de Canelas, past an old Roman road, traces of mines and a mining lake.",
    descriptionPt:
      "Um caminho pela Serra de Canelas, passando por um antigo caminho romano, vestígios de minas e um lago mineiro.",
  },
  {
    id: "jancido-mills",
    name: "Jancido Mills",
    namePt: "Moinhos de Jancido",
    area: "Gondomar",
    start: "UNIR bus (Ribeira, Foz do Sousa)",
    circular: true,
    landmarks: [],
    position: MOINHOS_DE_JANCIDO,
    outer: true,
    description:
      "A walk past the Jancido mills, beside the Sousa river, and an old power station.",
    descriptionPt:
      "Um caminho pelos Moinhos de Jancido, ao lado do rio Sousa, e por uma antiga central elétrica.",
  },
  {
    id: "alvura-park",
    name: "Alvura Park",
    namePt: "Parque da Alvura",
    area: "Maia",
    start: "STCP 7",
    circular: true,
    landmarks: [],
    position: ALVURA_PARK,
    outer: true,
    description:
      "A walk through Alvura Park, a growing riverside area along the Leça in Maia.",
    descriptionPt:
      "Um caminho pelo Parque da Alvura, uma zona do rio Leça em expansão, na Maia.",
  },
  {
    id: "north-of-river-leca",
    name: "North of the Leça River",
    namePt: "A Norte do Rio Leça",
    area: "Matosinhos",
    start: "UNIR bus (Monte Xisto)",
    circular: true,
    landmarks: [],
    position: MONTE_XISTO,
    outer: true,
    description:
      "A walk north of the Leça river, on a natural trail beside the water, with a makeshift park and a bridge of the Leixões railway line.",
    descriptionPt:
      "Um caminho a norte do rio Leça, por um trilho natural ao lado do rio, com um parque improvisado, passando por uma ponte da linha de Leixões.",
  },
  {
    id: "sanatorio-valongo",
    name: "Sanatório de Valongo",
    area: "Valongo",
    start: "STCP 700 (Estrada D. Miguel)",
    circular: true,
    landmarks: [],
    position: SANATORIO_VALONGO,
    outer: true,
    description:
      "A walk past the Sanatório de Valongo, climbing the hill to a windmill and some swings with lovely views.",
    descriptionPt:
      "Um caminho pelo Sanatório de Valongo, subindo a montanha, com um moinho de vento e uns baloiços com vistas bonitas.",
  },
  {
    id: "trofa-riverside",
    name: "Trofa Riverside",
    namePt: "Trofa Ribeirinha",
    area: "Trofa",
    start: "Trofa train station",
    circular: true,
    landmarks: [],
    position: TROFA_RIVERSIDE,
    outer: true,
    description:
      "A walk along the Ave river, with boardwalks, mills and the Parque das Azenhas, returning along a country road between cornfields.",
    descriptionPt:
      "Um caminho pelo rio Ave, com passadiços, moinhos e o Parque das Azenhas, voltando por uma estrada rural com campos de milho.",
  },
  {
    id: "valongo-trails",
    name: "Valongo Trails",
    namePt: "Trilhos de Valongo",
    area: "Valongo",
    start: "Valongo train station",
    circular: true,
    landmarks: [],
    position: VALONGO_STATION,
    outer: true,
    description:
      "A walk through Valongo up to the Church of Santa Justa, by a long wooden staircase, past old mines and a viewpoint over Porto. Alternatively, you can follow the Ferreira river to the village of Couce, with its drawbridge.",
    descriptionPt:
      "Um caminho por Valongo até à Igreja de Santa Justa, passando por uma grande escadaria de madeira, ao lado de minas antigas, e por um miradouro sobre o Porto. Em alternativa, pode-se fazer o percurso ao lado do rio Ferreira até à Aldeia de Couce, com uma ponte levadiça.",
  },
  {
    id: "cete",
    name: "Cete",
    area: "Paredes",
    start: "Cete train station",
    circular: true,
    landmarks: [],
    position: CETE_STATION,
    outer: true,
    description:
      "A walk around the village of Cete, near an old monastery, mixing country lanes with old trails beside a stream.",
    descriptionPt:
      "Um caminho pela aldeia de Cete, perto de um mosteiro antigo, misturando caminhos rurais com trilhos antigos ao lado de uma ribeira.",
  },
  {
    id: "rio-uima",
    name: "The Uíma River",
    namePt: "O Rio Uíma",
    area: "Santa Maria da Feira",
    start: "UNIR bus (N326)",
    circular: true,
    landmarks: [],
    position: RIO_UIMA,
    outer: true,
    description:
      "A walk along the Uíma river, over boardwalks and past farms, reaching the São Jorge spa.",
    descriptionPt:
      "Um caminho pelo rio Uíma, passando por passadiços e quintas e chegando às Termas de São Jorge.",
  },
  {
    id: "trofa-fervenca",
    name: "Trofa Fervença",
    area: "Trofa",
    hidden: true,
    circular: true,
    landmarks: [],
    position: FERVENCA,
    outer: true,
  },
  {
    id: "midoes-shale-village",
    name: "Midões Shale Village",
    namePt: "Aldeia de Xisto de Midões",
    area: "Gondomar",
    hidden: true,
    circular: true,
    landmarks: [],
    position: MIDOES,
    outer: true,
  },
  {
    id: "esmoriz-wooden-steps",
    name: "Esmoriz Wooden Steps",
    namePt: "Passadiços de Esmoriz",
    area: "Ovar",
    start: "Esmoriz train station",
    circular: true,
    landmarks: [],
    position: ESMORIZ_STATION,
    outer: true,
    description:
      "A walk along the Esmoriz boardwalks looking out over the Ria de Aveiro, with a fantastic wooden bridge.",
    descriptionPt:
      "Um caminho pelos passadiços de Esmoriz, a observar a Ria de Aveiro, com uma fantástica ponte de madeira.",
  },
  {
    id: "vizela-wooden-steps",
    name: "Vizela Wooden Steps",
    namePt: "Passadiços de Vizela",
    area: "Vizela",
    start: "Vizela train station",
    circular: true,
    landmarks: [],
    position: VIZELA_STATION,
    description:
      "A walk that starts at the Vizela spa, on wooden boardwalks through the countryside that end at a waterfall.",
    descriptionPt:
      "Um caminho que começa nas Termas de Vizela, por passadiços de madeira pela zona rural, que acabam numa queda de água.",
  },
  {
    id: "bioria",
    name: "BioRia",
    area: "Estarreja",
    start: "Salreu train station",
    circular: true,
    landmarks: [],
    position: SALREU_STATION,
    outer: true,
    description:
      "A walk through the biodiversity of the Ria de Aveiro, at Salreu.",
    descriptionPt:
      "Um caminho pela biodiversidade da Ria de Aveiro, em Salreu.",
  },
];

/** What the page and map show: every trail not marked hidden. */
export const trails = allTrails.filter((t) => !t.hidden);

/** Portuguese for starts and ends that aren't stops (stops show their bare name next to a badge). A place missing here shows in English. */
const placesPt: Record<string, string> = {};

/** A trail's name, start and end in the given language. */
export function trailText(trail: Trail, lang: Lang) {
  const place = (s?: string) => {
    if (!s) return s;
    if (operatorOf(s)) return stopName(s);
    return lang === "pt" ? (placesPt[s] ?? s) : s;
  };
  return {
    name: lang === "pt" ? (trail.namePt ?? trail.name) : trail.name,
    start: place(trail.start),
    end: place(trail.end),
    description:
      lang === "pt"
        ? (trail.descriptionPt ?? trail.description)
        : trail.description,
  };
}
