// Shared by the website and the phone app. Keep step keys stable in each category.
type Idea = {
  prompt: string;
  summary: string;
  request: string;
  words: string;
  ask: string;
  steps: [string, string, string];
};
export const ideas: Record<string, Idea> = {
  food: {
    prompt: "Dinner sorted",
    summary: "Meal delivery and food relief",
    request: "Ask for an extra portion",
    words:
      "dinner tonight cook cooking delivery freezer meal prep meals ready made groceries lunch hungry takeaway foodbank affordable free",
    ask: "Hey, if you’re cooking this week, could you put aside an extra portion for us? Even one dinner would make such a difference. No stress if it’s a busy week.",
    steps: [
      "Check meal delivery to my postcode",
      "Ask a friend to cover dinner one night",
      "Look for local food relief",
    ],
  },
  "postpartum-carers": {
    prompt: "Help with the kids",
    summary: "Nannies and local child care",
    request: "Ask for an hour with the kids",
    words:
      "childcare child care babysitting babysitter sitter daycare day care nanny nannies school pickup pick up afterschool help kids",
    ask: "Could you come over for an hour this week and play with the kids while I catch up on a few things? Happy to work around you.",
    steps: [
      "Write down the hours I need help with",
      "Ask someone for an hour with the kids",
      "Compare two local childcare options",
    ],
  },
  sleep: {
    prompt: "Time to rest",
    summary: "Sleep and settling support",
    request: "Ask for a break this weekend",
    words:
      "rest tired exhausted fatigue burnt out nap settling wake waking bedtime nights newborn awake sleepless",
    ask: "Would you have time to come over this weekend so I can have a quiet hour to rest? It’s completely fine if you can’t.",
    steps: [
      "Check which sleep services suit our stage",
      "Ask for an hour to rest this weekend",
      "Write down one question about settling",
    ],
  },
  lactation: {
    prompt: "Help with feeding",
    summary: "Feeding advice and local support",
    request: "Ask for company during a feed",
    words:
      "breastfeeding breast milk formula bottles bottle latching solids pumping expressing baby weaning",
    ask: "Could you keep me company at a feed this week? I’d love a chat and an extra pair of hands afterwards.",
    steps: [
      "Find a feeding support session",
      "Ask for company during a feed",
      "Check my local child health service",
    ],
  },
  counselling: {
    prompt: "Someone to talk to",
    summary: "Mental health and emotional support",
    request: "Ask for a ten-minute call",
    words:
      "mental health anxious anxiety feeling down blue postnatal depression counsellor overwhelmed lonely stressed psychologist burnout struggling emotional wellbeing talk someone",
    ask: "Hey, I’ve had a lot on my mind lately. Have you got ten minutes for a call today? I’d really love someone to listen.",
    steps: [
      "Look at ways to speak to someone",
      "Ask a friend for a ten-minute call",
      "Make time for a check-in this week",
    ],
  },
  cleaning: {
    prompt: "Help around the house",
    summary: "Cleaning and laundry pick-up",
    request: "Ask for help with the washing",
    words:
      "housework cleaner clean cleaners washing laundry folding dishes mess kitchen tidying chores ironing vacuum home house",
    ask: "Could you give me a hand folding a load of washing when you’re next here? I’d love the help and a catch-up.",
    steps: [
      "Get a quote for one clean",
      "Ask for help folding the washing",
      "Check local laundry pick-up times",
    ],
  },
  "life-admin": {
    prompt: "A shorter to-do list",
    summary: "Home organisation and family costs",
    request: "Ask for company while doing admin",
    words:
      "appointments errands paperwork bills shopping organising organizer calendar bookings paperwork forms family payments subsidy budget mental load lists",
    ask: "Would you sit with me for 20 minutes this week while I get through some life admin? A bit of company would make it easier to start.",
    steps: [
      "Pick one errand to hand over",
      "Ask someone to sit with me for admin",
      "Check family payment estimates",
    ],
  },
  community: {
    prompt: "Some adult company",
    summary: "Playgroups and local activities",
    request: "Invite a friend for a walk",
    words:
      "friends feeling mums mothers group meet people playgroup parents local nearby chat lonely isolated adult company social walk coffee connection",
    ask: "Fancy a short walk or a coffee with me this week? I could really use some grown-up company. Kids welcome!",
    steps: [
      "Find a nearby group that fits our week",
      "Invite someone for a walk",
      "Check activities at a neighbourhood house",
    ],
  },
};
export const supportRoles = [
  "A friend",
  "My partner",
  "Family",
  "A neighbour",
  "A local group",
  "A professional",
];
type Entry = {
  slug: string;
  title: string;
  shortTitle: string;
  need: string;
  tagline: string;
  description: string;
  features: string[];
};
export function matchesSupport(
  service: Entry,
  query: string,
  sources: readonly {
    serviceSlug: string;
    name: string;
    description: string;
  }[],
) {
  const words = (text: string) =>
    text
      .toLowerCase()
      .replace(/['’]/g, "")
      .match(/[a-z0-9]+/g) ?? [];
  const terms = words(query).filter(
    (word) =>
      ![
        "a",
        "an",
        "i",
        "im",
        "am",
        "my",
        "me",
        "we",
        "our",
        "the",
        "and",
        "or",
        "to",
        "for",
        "with",
        "need",
        "help",
        "some",
        "can",
        "get",
        "find",
        "in",
        "is",
        "so",
        "really",
        "want",
        "please",
        "support",
        "near",
      ].includes(word),
  );
  const pool = words(
    [
      ideas[service.slug]?.prompt,
      ideas[service.slug]?.summary,
      service.title,
      service.shortTitle,
      service.need,
      service.tagline,
      service.description,
      ...service.features,
      ideas[service.slug]?.words,
      ...sources
        .filter((item) => item.serviceSlug === service.slug)
        .map((item) => item.name + " " + item.description),
    ].join(" "),
  );
  return terms.every((term) => pool.some((word) => word.startsWith(term)));
}
