// All website copy that is likely to change as Vorapicks grows lives here:
// links, service areas, rewards rules and contact details. Edit this file and
// redeploy; the pages read from it.

export const SITE = {
  name: 'Vorapicks',
  legalName: 'Vorapicks Ltd',
  url: 'https://www.vorapicks.com',
  tagline: 'Food. Groceries. Fresh from the people who sell them.',
  description:
    'Vorapicks is a Nigerian food and agricultural marketplace connecting you to farmers, market traders, restaurants, grocery stores, food vendors and delivery riders, all in one app.',
  rc: 'RC 9991963',
  address: 'John Great Court 2, Lekki Peninsula II, Lekki, Lagos State, Nigeria',
  email: 'admin@vorapicks.com',
  phone: '07078160122',
  phoneIntl: '+2347078160122',
}

// Where the buttons go. The web app is live now; set the store links when the
// apps are published and the buttons switch over automatically.
export const LINKS = {
  webApp: 'https://app.vorapicks.com',
  playStore: '' as string, // e.g. 'https://play.google.com/store/apps/details?id=co.vorapicks.vorapicks'
  appStore: '' as string, // e.g. 'https://apps.apple.com/ng/app/vorapicks/id...'
  // Merchants and riders register in the app: sign up, then choose Seller or Rider.
  merchantSignup: 'https://app.vorapicks.com',
  riderSignup: 'https://app.vorapicks.com',
}

// Add each profile link when the account is ready; icons without a link are
// shown greyed out.
export const SOCIAL: { name: 'Instagram' | 'Facebook' | 'TikTok' | 'LinkedIn'; href: string }[] = [
  { name: 'Instagram', href: '' },
  { name: 'Facebook', href: '' },
  { name: 'TikTok', href: '' },
  { name: 'LinkedIn', href: '' },
]

export const NAV = [
  { label: 'Services', href: '/services' },
  { label: 'Fair Price', href: '/fair-price' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Locations', href: '/locations' },
  { label: 'Rewards', href: '/rewards' },
  { label: 'Merchants', href: '/merchants' },
  { label: 'Riders', href: '/riders' },
]

export type ServiceKey = 'food' | 'grocery' | 'agri' | 'restaurant' | 'vendor' | 'delivery'

export const SERVICES: { key: ServiceKey; title: string; summary: string; points: string[]; audience: string }[] = [
  {
    key: 'food',
    title: 'Food Ordering',
    summary: 'Meals from local restaurants and kitchens near you.',
    points: ['Order meals from local restaurants.', 'Discover different cuisines and food vendors.', 'Get meals delivered conveniently.'],
    audience: 'For customers',
  },
  {
    key: 'grocery',
    title: 'Grocery Shopping',
    summary: 'Everyday essentials from stores and supermarkets.',
    points: [
      'Shop for everyday household groceries.',
      'Buy food essentials from grocery stores and supermarkets.',
      'Have groceries delivered to your location.',
    ],
    audience: 'For customers',
  },
  {
    key: 'agri',
    title: 'Agricultural Marketplace',
    summary: 'Fresh produce, straight from farmers and produce sellers.',
    points: [
      'Connect directly with farmers and agricultural produce sellers.',
      'Discover fresh agricultural produce.',
      'Make farm produce easier to reach for homes and businesses.',
    ],
    audience: 'For customers, farmers and businesses',
  },
  {
    key: 'restaurant',
    title: 'Restaurant Marketplace',
    summary: 'A digital home for restaurants to grow.',
    points: ['Reach more customers.', 'Show your menu and receive orders.', 'Grow your business on a digital marketplace.'],
    audience: 'For restaurants',
  },
  {
    key: 'vendor',
    title: 'Vendor & Merchant Marketplace',
    summary: 'Market traders and food vendors, now online.',
    points: [
      'Sell online as a local food vendor or market trader.',
      'Get a digital storefront and simple tools to manage orders and stock.',
      'Reach customers within your service area.',
    ],
    audience: 'For traders, vendors and stores',
  },
  {
    key: 'delivery',
    title: 'Delivery Services',
    summary: 'Riders who pick up and deliver every order.',
    points: [
      'Connects customers and merchants with delivery riders.',
      'A dedicated rider app for jobs, navigation and earnings.',
      'Convenient pickup and delivery, with live tracking.',
    ],
    audience: 'For customers, merchants and riders',
  },
]

export type AudienceKey = 'consumers' | 'farmers' | 'traders' | 'restaurants' | 'grocers' | 'vendors' | 'riders'

export const AUDIENCES: { key: AudienceKey; title: string; text: string; href: string; cta: string }[] = [
  { key: 'consumers', title: 'Consumers', text: 'Easy access to meals, groceries and fresh farm produce, delivered to you.', href: '/download', cta: 'Get the app' },
  { key: 'farmers', title: 'Farmers', text: 'Reach more buyers for your harvest and grow beyond your local market.', href: '/merchants', cta: 'Sell your produce' },
  { key: 'traders', title: 'Market Traders', text: 'Take your market stall online and keep selling after the market closes.', href: '/merchants', cta: 'Open your store' },
  { key: 'restaurants', title: 'Restaurants', text: 'Reach new customers and manage orders from one simple dashboard.', href: '/merchants', cta: 'List your menu' },
  { key: 'grocers', title: 'Grocery Stores', text: 'Put your shelves online so customers nearby can order from you.', href: '/merchants', cta: 'Sell online' },
  { key: 'vendors', title: 'Food Vendors', text: 'Independent cooks and food sellers can grow a loyal customer base.', href: '/merchants', cta: 'Start selling' },
  { key: 'riders', title: 'Delivery Riders', text: 'Earn from deliveries as an independent partner, on your own schedule.', href: '/riders', cta: 'Become a rider' },
]

export const FAIR_PRICE = [
  { title: 'Merchants set their own prices', text: 'Every product and menu price is set by the merchant who sells it, not by us.' },
  { title: 'No hidden markups', text: 'We do not add anything to a merchant’s product prices. What they charge is what you see.' },
  { title: 'No artificial inflation', text: 'Prices are never pushed up because of demand, time of day or where you are.' },
  { title: 'Clear charges at checkout', text: 'Delivery and service fees are shown on their own lines before you pay.' },
  { title: 'Fair to both sides', text: 'Customers pay a fair price, and merchants keep control of their business.' },
]

export const STEPS = [
  { title: 'Discover', text: 'Browse restaurants, grocery stores, vendors and farm produce near you.' },
  { title: 'Order', text: 'Choose what you need and pay securely in the app.' },
  { title: 'Connect', text: 'Your order goes straight to the merchant, who gets it ready.' },
  { title: 'Deliver', text: 'A Vorapicks rider picks it up and brings it to you.' },
  { title: 'Enjoy', text: 'Receive your order and confirm it with your handoff code.' },
]

// Service areas. status: 'planned' = target launch area (not yet confirmed),
// 'live' = taking orders. Change an area to 'live' once it is operating.
export type AreaStatus = 'live' | 'planned'
export type Area = { name: string; region: 'Mainland' | 'Island'; lat: number; lng: number; status: AreaStatus }

export const AREAS: Area[] = [
  { name: 'Ikeja', region: 'Mainland', lat: 6.6018, lng: 3.3515, status: 'planned' },
  { name: 'Yaba', region: 'Mainland', lat: 6.5095, lng: 3.3711, status: 'planned' },
  { name: 'Surulere', region: 'Mainland', lat: 6.4969, lng: 3.3537, status: 'planned' },
  { name: 'Maryland', region: 'Mainland', lat: 6.5717, lng: 3.3672, status: 'planned' },
  { name: 'Oshodi', region: 'Mainland', lat: 6.5552, lng: 3.3436, status: 'planned' },
  { name: 'Egbeda', region: 'Mainland', lat: 6.5915, lng: 3.2905, status: 'planned' },
  { name: 'Iyana Ipaja', region: 'Mainland', lat: 6.6114, lng: 3.2668, status: 'planned' },
  { name: 'Mile 2', region: 'Mainland', lat: 6.4614, lng: 3.3172, status: 'planned' },
  { name: 'Lekki Phase 1', region: 'Island', lat: 6.4474, lng: 3.4723, status: 'planned' },
  { name: 'Victoria Island', region: 'Island', lat: 6.4281, lng: 3.4219, status: 'planned' },
  { name: 'Ikoyi', region: 'Island', lat: 6.4541, lng: 3.4347, status: 'planned' },
  { name: 'Ajah', region: 'Island', lat: 6.4698, lng: 3.5852, status: 'planned' },
  { name: 'Orchid', region: 'Island', lat: 6.4518, lng: 3.5458, status: 'planned' },
  { name: 'Obalende', region: 'Island', lat: 6.4462, lng: 3.4057, status: 'planned' },
]

export const EXPANSION = [
  { name: 'Abuja', text: 'Federal Capital Territory, our next planned city.' },
  { name: 'More Nigerian cities', text: 'Other major cities across Nigeria as we grow.' },
]

export const REWARDS = {
  qualifyingOrders: 8,
  rewardOrder: 9,
  windowDays: 90,
  minSubtotal: 7000,
  // The free item is worth up to this much and must be used within validDays.
  // Keep in step with the server settings (lib/server/settings.ts).
  maxReward: 5000,
  validDays: 30,
}

export const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

// ---------------------------------------------------------------------------
// Photos (in public/site/photos). Swap a file or change `src` to update a
// picture everywhere it is used.

export type Photo = { src: string; alt: string; position?: string }

export const PHOTOS = {
  groceryShopper: { src: '/site/photos/grocery-shopper.jpg', alt: 'A shopper choosing fresh tomatoes in a grocery store', position: '50% 40%' },
  cassavaHarvest: { src: '/site/photos/cassava-harvest.jpg', alt: 'Farmers harvesting cassava into woven baskets' },
  jollofRice: { src: '/site/photos/jollof-rice.jpg', alt: 'A plate of jollof rice with grilled chicken and fried plantain' },
  tomatoSeller: { src: '/site/photos/tomato-seller.jpg', alt: 'A market trader selling fresh tomatoes at her stall', position: '50% 30%' },
  foodSpread: { src: '/site/photos/food-spread.jpg', alt: 'Jollof rice, grilled chicken and fresh vegetables' },
  produceStall: { src: '/site/photos/produce-stall.jpg', alt: 'A market stall piled with fruit and vegetables' },
  freshProduce: { src: '/site/photos/fresh-produce.jpg', alt: 'Tomatoes, peppers, onions, pineapples and mangoes at a market' },
  vegBaskets: { src: '/site/photos/veg-baskets.jpg', alt: 'Baskets of tomatoes, peppers, cabbage, yams and potatoes' },
  farmerHarvest: { src: '/site/photos/farmer-harvest.jpg', alt: 'A smiling farmer carrying a crate of freshly harvested vegetables', position: '50% 35%' },
  marketVendor: { src: '/site/photos/market-vendor.jpg', alt: 'A smiling market vendor selling fresh fish and vegetables', position: '60% 40%' },
  vorapicksRider: { src: '/site/photos/vorapicks-rider.jpg', alt: 'A Vorapicks rider on a motorbike carrying a branded green delivery bag', position: '50% 55%' },
} satisfies Record<string, Photo>

export const SERVICE_PHOTOS: Partial<Record<ServiceKey, Photo>> = {
  food: PHOTOS.jollofRice,
  grocery: PHOTOS.groceryShopper,
  agri: PHOTOS.cassavaHarvest,
  restaurant: PHOTOS.foodSpread,
  vendor: PHOTOS.tomatoSeller,
  delivery: PHOTOS.vorapicksRider,
}
