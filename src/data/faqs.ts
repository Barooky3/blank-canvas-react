// Answers support links written as [text](url). Internal links start with "/".
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  showOnHome: boolean;
}

const TIKTOK = '[TikTok](https://www.tiktok.com/@frag_nerdz)';

export const WHY_CHEAP_STANDARD =
  "The perfumes come from a grey market supplier. Shops often have to get rid of old stock to make space for new stock. These shops then sell their old stock in bulk at ridiculously low prices to grey market suppliers.\n\nA normal perfume lasts for 8-15 years before expiry, the ones we sell lasts for 2-5 years before expiry, so these have the normal smell and last 7-8 hours on skin, but with reduced shelf life meaning they expire earlier. Thats why we can sell for so cheap.\n\nYou get a DHL tracking number after ordering, if you don't mind us using your name we can post a vid packing your order, and you can also return if you don't like them or have issues, we have a full return and [refund policy](/return-policy) on the site.";

export const WHY_CHEAP_REPLICA =
  "These are high-quality replica fragrances — inspired-by versions of the designer originals, not the branded bottles themselves. They're blended to smell the same as the scents you already know, using the same core notes, so on the skin they're virtually indistinguishable from the originals.\n\nThe one trade-off is longevity: because they use a lighter concentration of aroma oils, they may last a little less on the skin than an original — typically a few hours rather than a full day.\n\nThey're made with skin-safe ingredients and carry no risk of skin damage or irritation, so you get the same smell you love, at a fraction of the price, with complete peace of mind.";

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'why-cheap',
    question: 'Why are the fragrances so cheap, is there a catch?',
    answer: WHY_CHEAP_STANDARD,
    showOnHome: true,
  },
  {
    id: 'packaging-video',
    question: 'How can I know my package will be shipped?',
    answer: `As an optional service, we allow customers to see a video of their items being packaged in real time and their name visible, with bonus samples and gifts added if you consent to it being posted. If you contact us on our ${TIKTOK} with your order number and email as soon as you order, we'll send you a video of us packing your exact items with your name showing in the background for authenticity, it will only be posted with your consent.`,
    showOnHome: true,
  },
  {
    id: 'help-choose',
    question: "What if I don't know what to pick?",
    answer: `If you're unsure of what to buy, give us a message on our ${TIKTOK} and we can help you choose a fragrance based on your specific age, occasions, etc.`,
    showOnHome: false,
  },
  {
    id: 'shipping',
    question: 'What is the shipping like?',
    answer:
      'Shipping times take around 4–6 business days to all countries in the EU and UK, and 6–8 business days outside of the EU. Express delivery times is 2-4 business days worldwide.',
    showOnHome: true,
  },
  {
    id: 'tracking',
    question: 'How can I track my package?',
    answer: 'After ordering, you receive a DHL tracking number and updates about your order.',
    showOnHome: true,
  },
  {
    id: 'return-policy',
    question: "What if i dont like the fragrance or change my mind?",
    answer: 'We offer a relatively flexible return and refund policy. Please read it [here](/return-policy).',
    showOnHome: true,
  },
];
