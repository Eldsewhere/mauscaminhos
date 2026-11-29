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
    limited: "Limited access",
    limitedHint:
      "Needs a booking or a ticket, or isn't always open to the public.",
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
  },
  pt: {
    langName: "Português",
    langSwitch: "Idioma",
    tagline: "Quão bem conheces o Porto?",
    intro:
      "Grupo de caminhadas e exploração nas áreas menos conhecidas do Porto e arredores, acessíveis por transporte público.",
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
    limited: "Acesso limitado",
    limitedHint:
      "Precisa de marcação ou de bilhete, ou nem sempre está aberto ao público.",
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
  },
} satisfies Record<Lang, unknown>;

export type Strings = (typeof ui)["en"];
