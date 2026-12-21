// One place for site-wide settings. Edit these, not the page files.
export const SITE = {
  name: 'Covenant Living',
  tagline: 'Gospel-centered printables for families, missionaries, and Primary',
  url: 'https://covenantlivingco.com',
  // Your Share & Save shop link (Shop Manager → Marketing → Share & Save).
  // Must be the yourshopname.etsy.com format so Etsy credits the sale.
  etsyShopUrl: 'https://CovenantLiving.etsy.com',
  pinterestUrl: '', // add once the Pinterest business account is set up
  // Paste the form "action" URL from Kit or MailerLite here.
  // Leave empty and the signup box shows a "coming soon" note instead of a form.
  emailFormAction: '',
  // Home page hero backdrops: they slowly cross-fade and zoom. Put photos in public/images/hero/.
  // Wide photos (at least 1600px across) work best. One to three images.
  heroImages: ['/images/hero/hero-newyear.webp', '/images/hero/hero-advent.webp', '/images/hero/hero-scripture-cards.webp'],
  // Products fanned across the right side of the hero (slugs from products.ts, need an image).
  heroProducts: ['family-nt-journal-2027', 'luke-2-advent-cards', 'daily-scripture-cards-2027'],
  // Home page "In season" section: swap these each season (slugs from products.ts)
  inSeason: {
    eyebrow: 'Ready for the new year',
    title: 'Start 2027 in the scriptures',
    products: ['family-nt-journal-2027', 'daily-scripture-cards-2027', 'temple-tracker'],
  },
  // Out-of-season products: hidden everywhere on the site (home, Shop, AI summary) until removed from this list
  offSeason: ['gratitude-journal'],
  // Blog posts featured on the home page, first one large (file names in src/content/blog/).
  // Leave empty to show the newest posts.
  homePosts: ['come-follow-me-2027-new-testament-family', 'temple-goals-for-the-new-year', '12-days-of-christmas-scripture-reading'],
  // Interactive Luke 2 Advent calendar on the home page. Set to false after Christmas.
  showAdvent: true,
  // How many days show the real printed card (images in public/images/advent/dec01.webp …).
  // Later days show the verse as text plus a link to the Etsy listing.
  adventCardDays: 5,
  // Default image when a page is shared (1200×630)
  ogImage: '/images/og-default.jpg',
  author: {
    name: 'Sarah',
    image: '/images/about/sarah.webp',
    bio: 'Sarah is the maker behind Covenant Living. She served a full-time mission in Barcelona, Spain, and designs gospel-centered printables for missionaries, families, and Primary leaders.',
  },
  aiDisclosure:
    'Some illustrations on this site were created with the help of AI tools and finished by hand.',
};

export const CATALOG_SECTIONS = [
  'Christmas',
  'Missionary Printables',
  'Come Follow Me',
  'Invitations & Canva Templates',
  'Scripture Wall Art',
  'Baptism Prep',
  'Primary Resources',
] as const;

export type CatalogSection = (typeof CATALOG_SECTIONS)[number];
