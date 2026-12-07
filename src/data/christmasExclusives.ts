import type { Product } from '@/types/product';
import { CHRISTMAS_THEME } from '@/config/seasonal';

// Christmas Market exclusives. Kept out of the main `products` catalog so they
// never appear in the shop, search, brand pages or home sections. They are only
// reachable from the Christmas Market and disappear when CHRISTMAS_THEME is off.
export const christmasExclusives: Product[] = [
  {
    id: 'oajan',
    addedAt: '2026-12-07',
    name: 'Oajan',
    brand: 'Parfums de Marly',
    price: 50.39,
    category: 'unisex',
    description: 'A warm oriental gourmand that opens with a seductive blend of honey and cinnamon, evolves into a heart of amber and labdanum, and settles into the soft warmth of vanilla and tonka bean.',
    scentNotes: {
      top: ['Honey', 'Cinnamon', 'Osmanthus'],
      heart: ['Amber', 'Labdanum', 'Benzoin'],
      base: ['Vanilla', 'Tonka Bean', 'Patchouli'],
    },
    scentNoteImages: {
      'Honey': '/scent-notes/honey.png',
      'Cinnamon': '/scent-notes/cinnamon.png',
      'Osmanthus': '/scent-notes/osmanthus.png',
      'Amber': '/scent-notes/amber.png',
      'Labdanum': '/scent-notes/labdanum.png',
      'Benzoin': '/scent-notes/benzoin.png',
      'Vanilla': '/scent-notes/vanilla.png',
      'Tonka Bean': '/scent-notes/tonka-bean.png',
      'Patchouli': '/scent-notes/patchouli.png',
    },
    accentColor: '#B5651D',
    image: '/product-images/oajan.png',
    additionalImages: ['/product-images/oajan-notes.png'],
    affiliateUrl: '/product/oajan',
    inStock: true,
    variants: [
      { ml: 75, price: 50.39, inStock: true },
      { ml: 125, price: 59.99, inStock: true },
    ],
  },
  {
    id: 'angels-share-paradis',
    addedAt: '2026-12-07',
    name: "Angels' Share Paradis",
    brand: 'Kilian',
    price: 46.99,
    category: 'unisex',
    description: 'A festive twist on the cognac classic: juicy raspberry and cognac up top, a heart of Bulgarian rose and cinnamon, drying down to tonka bean and oak.',
    scentNotes: {
      top: ['Raspberry', 'Cognac'],
      heart: ['Rose', 'Cinnamon'],
      base: ['Tonka Bean', 'Oak'],
    },
    scentNoteImages: {
      'Raspberry': '/scent-notes/raspberry.png',
      'Rose': '/scent-notes/rose.png',
      'Cinnamon': '/scent-notes/cinnamon.png',
      'Tonka Bean': '/scent-notes/tonka-bean.png',
      'Oak': '/scent-notes/woody-notes.png',
      'Cognac': '/scent-notes/cognac.png',
    },
    accentColor: '#9E2B25',
    image: '/product-images/angels-share-paradis.png',
    affiliateUrl: '/product/angels-share-paradis',
    inStock: true,
    variants: [{ ml: 50, price: 46.99, inStock: true }],
  },
  {
    id: 'by-the-fireplace',
    addedAt: '2026-12-07',
    name: 'Replica By the Fireplace',
    brand: 'Maison Margiela',
    price: 39.99,
    category: 'unisex',
    description: 'Burning wood and roasted chestnuts on a cold night: pink pepper, orange blossom and clove, a smoky chestnut, guaiac and cade heart, and a creamy vanilla base.',
    scentNotes: {
      top: ['Pink Pepper', 'Orange Blossom', 'Clove'],
      heart: ['Chestnut', 'Guaiac Wood', 'Cade'],
      base: ['Vanilla', 'Cashmeran', 'Peru Balsam'],
    },
    scentNoteImages: {
      'Pink Pepper': '/scent-notes/pink-pepper.png',
      'Orange Blossom': '/scent-notes/orange-blossom.png',
      'Clove': '/scent-notes/clove.png',
      'Chestnut': '/scent-notes/chestnut.png',
      'Guaiac Wood': '/scent-notes/woody-notes.png',
      'Cade': '/scent-notes/smoked-wood.png',
      'Vanilla': '/scent-notes/vanilla.png',
      'Cashmeran': '/scent-notes/cashmeran.png',
      'Peru Balsam': '/scent-notes/peru-balsam.png',
    },
    accentColor: '#A0612B',
    image: '/product-images/by-the-fireplace.png',
    affiliateUrl: '/product/by-the-fireplace',
    inStock: true,
    variants: [{ ml: 100, price: 39.99, inStock: true }],
  },
  {
    id: 'bad-boy-extreme',
    addedAt: '2026-12-07',
    name: 'Bad Boy Extreme',
    brand: 'Carolina Herrera',
    price: 29.99,
    category: 'men',
    description: 'An ambery aromatic woody scent: sage and ginger open into vetiver and cocoa, settling on a deep base of tonka bean and patchouli.',
    scentNotes: {
      top: ['Sage', 'Ginger'],
      heart: ['Vetiver', 'Cocoa'],
      base: ['Tonka Bean', 'Patchouli'],
    },
    scentNoteImages: {
      'Sage': '/scent-notes/sage.png',
      'Ginger': '/scent-notes/ginger.png',
      'Vetiver': '/scent-notes/vetiver.png',
      'Cocoa': '/scent-notes/cocoa.png',
      'Tonka Bean': '/scent-notes/tonka-bean.png',
      'Patchouli': '/scent-notes/patchouli.png',
    },
    accentColor: '#B8892E',
    image: '/product-images/bad-boy-extreme.png',
    affiliateUrl: '/product/bad-boy-extreme',
    inStock: true,
    variants: [{ ml: 100, price: 29.99, inStock: true }],
  },
];

export const CHRISTMAS_EXCLUSIVE_IDS = new Set(christmasExclusives.map((p) => p.id));

export const getActiveChristmasExclusives = (): Product[] =>
  CHRISTMAS_THEME ? christmasExclusives : [];

export const getActiveChristmasExclusive = (id: string): Product | undefined =>
  CHRISTMAS_THEME ? christmasExclusives.find((p) => p.id === id) : undefined;
