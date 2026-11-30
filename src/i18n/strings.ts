/** The site's languages, in the order the flags appear. */
export const langs = ["pt", "en"] as const;
export type Lang = (typeof langs)[number];

/** Every piece of interface text, in both languages. Trail text lives in data/trails.ts. */
export const ui = {
  en: {
    langName: "English",
    langSwitch: "Language",
    tagline: "How well do you know Porto?",
    intro:
      "A group for walking and exploring the lesser-known parts of Porto and its surroundings, all reachable by public transport.",
    aboutLabel: "About Maus Caminhos",
    about:
      "Maus Caminhos was started in 2024 by people who met at other events in Porto, to go walking after work on weekdays: walks of moderate length, around 2 hours, reachable by public transport.\n\n" +
      "Some of the members have also done other outdoor events at weekends.\n\n" +
      "We talk on a WhatsApp channel; to join, get in touch with us on our Instagram. We speak Portuguese and English.\n\n" +
      "The group takes a break during the rainy season, and the third edition starts in March 2027.",
    mapLabel: "Map of trails",
    fullscreen: "Full-screen map",
    exitFullscreen: "Exit full screen",
    trailsLabel: "Trails",
    comingSoon: "Coming soon.",
    photoComingSoon: "Photo coming soon",
    start: "Start",
    end: "End",
    route: "Route",
    circular: "Circular",
    walks: "Walks",
    events: "Events",
    outer: "Outer trail",
    outerHint:
      "Beyond Porto's neighbouring municipalities, or takes more effort to reach by public transport.",
    landmarks: "Landmarks",
    openPhotos: (name: string) => `Open ${name} photos`,
    photosOf: (name: string) => `${name} photos`,
    photoAlt: (name: string, i: number, n: number) =>
      `${name}, photo ${i} of ${n}`,
    previousPhoto: "Previous photo",
    nextPhoto: "Next photo",
    trailStepHint: "Scroll or swipe up and down to change trail",
    close: "Close",
    share: "Share link",
    linkCopied: "Link copied",
  },
  pt: {
    langName: "Português",
    langSwitch: "Idioma",
    tagline: "Quão bem conheces o Porto?",
    intro:
      "Grupo de caminhadas e exploração nas áreas menos conhecidas do Porto e arredores, acessíveis por transporte público.",
    aboutLabel: "Sobre os Maus Caminhos",
    about:
      "Os Maus Caminhos foram criados em 2024 por pessoas que se conheceram noutros eventos do Porto, com o objetivo de fazer caminhadas depois do trabalho, durante a semana, com uma duração moderada (perto de 2 horas) e com acesso por transportes públicos.\n\n" +
      "Também foram realizados outros eventos ao ar livre com alguns dos membros aos fins de semana.\n\n" +
      "A comunicação é feita através de um canal de WhatsApp; para entrar, contacta-nos através do nosso Instagram. Falamos português e inglês.\n\n" +
      "O grupo faz uma pausa na época das chuvas, e a terceira edição começa em março de 2027.",
    mapLabel: "Mapa dos percursos",
    fullscreen: "Mapa em ecrã inteiro",
    exitFullscreen: "Sair do ecrã inteiro",
    trailsLabel: "Percursos",
    comingSoon: "Em breve.",
    photoComingSoon: "Fotografia em breve",
    start: "Início",
    end: "Fim",
    route: "Percurso",
    circular: "Circular",
    walks: "Caminhadas",
    events: "Eventos",
    outer: "Trilho",
    outerHint:
      "Para lá dos concelhos vizinhos do Porto, ou a que se chega de transportes públicos com mais esforço.",
    landmarks: "Pontos de interesse",
    openPhotos: (name: string) => `Abrir as fotografias de ${name}`,
    photosOf: (name: string) => `Fotografias de ${name}`,
    photoAlt: (name: string, i: number, n: number) =>
      `${name}, fotografia ${i} de ${n}`,
    previousPhoto: "Fotografia anterior",
    nextPhoto: "Fotografia seguinte",
    trailStepHint: "Desliza para cima ou para baixo para mudar de percurso",
    close: "Fechar",
    share: "Partilhar link",
    linkCopied: "Link copiado",
  },
} satisfies Record<Lang, unknown>;

export type Strings = (typeof ui)["en"];
