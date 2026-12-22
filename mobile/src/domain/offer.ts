// Only include practical actions the author explicitly chooses. Never pass plan data here.
export const favours = [
  {
    slug: "food",
    label: "An extra dinner",
    words: "drop off an extra portion of dinner",
  },
  {
    slug: "postpartum-carers",
    label: "An hour with the kids",
    words: "spend an hour with the kids",
  },
  {
    slug: "sleep",
    label: "A break to rest",
    words: "come over so I can get an hour of rest",
  },
  {
    slug: "cleaning",
    label: "A hand with washing",
    words: "give me a hand folding some washing",
  },
  {
    slug: "community",
    label: "A walk together",
    words: "join me for a short walk",
  },
  {
    slug: "counselling",
    label: "A quick call",
    words: "give me a ten-minute call",
  },
  {
    slug: "life-admin",
    label: "An errand",
    words: "pick up a few things from the shops",
  },
  {
    slug: "lactation",
    label: "Company during a feed",
    words: "keep me company during a feed",
  },
];
export function offerMessage(slugs: string[]) {
  const actions = favours
    .filter((f) => slugs.includes(f.slug))
    .slice(0, 3)
    .map((f) => f.words);
  if (!actions.length) return "";
  const last = actions.pop();
  const options = actions.length ? actions.join(", ") + " or " + last : last;
  return (
    "Thanks for offering to help. Would you be able to " +
    options +
    " this week? " +
    (actions.length ? "Any one of those would be lovely. " : "") +
    "No pressure if this week’s busy."
  );
}
