// Toggle the site-wide Christmas theme (festive red accent, snowfall, hero "Christmas Market" button).
export const CHRISTMAS_THEME = true;

// Discount applied to every Christmas Market fragrance while the theme is on (0.1 = 10% off).
export const CHRISTMAS_DISCOUNT = 0.1;

export const isChristmasDiscounted = (productId: string) =>
  CHRISTMAS_THEME &&
  CHRISTMAS_DISCOUNT > 0 &&
  (WINTER_FRAGRANCE_ID_SET.has(productId) || CHRISTMAS_EXCLUSIVE_ID_LIST.includes(productId));

// Must match the ids in src/data/christmasExclusives.ts (kept here to avoid a circular import).
const CHRISTMAS_EXCLUSIVE_ID_LIST = ['oajan', 'angels-share-paradis', 'by-the-fireplace', 'bad-boy-extreme'];

// Fragrances shown in the Christmas Market collection: warm, spicy, sweet,
// ambery, tobacco and gourmand scents that perform best in cold weather.
export const WINTER_FRAGRANCE_IDS = [
  'tom-ford-tobacco-vanille',
  'khamrah-parfum',
  'khamrah-qahwa',
  'baccarat-rouge-540-extrait',
  'layton',
  'althair',
  'stronger-with-you-intensely',
  'stronger-with-you-amber',
  'stronger-with-you-absolutely',
  'stronger-with-you-parfum',
  'spicebomb-extreme',
  'le-male-elixir',
  'le-male-elixir-absolu',
  'le-male-le-parfum',
  'born-in-roma-intense',
  '1-million-elixir',
  '1-million-parfum',
  'the-most-wanted-parfum',
  'the-most-wanted-edp-intense',
  'invictus-victory-elixir',
  'initio-side-effect',
  'tonka-cola',
  'xplicit-vanilla',
  'black-orchid',
  'aoud-vanille',
  'amore-caffe',
  'black-opium',
  'giardini-bianco-latte',
  'le-sablier-pharaon',
];

const WINTER_FRAGRANCE_ID_SET = new Set(WINTER_FRAGRANCE_IDS);
