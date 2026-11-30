export interface NavLinkItem {
  label: string;
  to: string;
  icon?: string;
}

export interface NavCategoryGroup {
  label: string;
  items: NavLinkItem[];
}

export const BARCODE_SCANNERS_MENU: NavLinkItem[] = [
  {
    label: '1D Barcode Scanners',
    to: '/barcode-scanners/?_barcode_type=1d',
    icon: '/media/us/2026/09/Vector-6.png',
  },
  {
    label: '1D & 2D Barcode Scanners',
    to: '/barcode-scanners/?_barcode_type=1d-2d',
    icon: '/media/us/2026/09/Vector-1.png',
  },
  {
    label: 'Open Box – Like New Scanners',
    to: '/open-box-scanners/',
  },
  {
    label: 'Accessories',
    to: '/barcode-scanners/?_scanner_type=accessories',
    icon: '/media/us/2026/09/Accessories-1.png',
  },
  {
    label: 'All Products',
    to: '/barcode-scanners/',
    icon: '/media/us/2026/09/All-Products.png',
  },
];

export const SHOP_BY_INDUSTRY_MENU: NavCategoryGroup[] = [
  {
    label: 'Manufacturing & Industrial',
    items: [
      { label: 'Aerospace & Defense', to: '/aerospace-defense/' },
      { label: 'Automotive Manufacturing & Dealerships', to: '/automotive-manufacturing-dealerships/' },
      { label: 'Electronics Manufacturing', to: '/electronics-manufacturing/' },
      { label: 'Food & Beverage Processing', to: '/food-beverage-processing/' },
      { label: 'General Manufacturing', to: '/general-manufacturing/' },
      { label: 'Medical Device Manufacturing', to: '/medical-device-manufacturing/' },
      { label: 'Textile & Apparel Manufacturing', to: '/textile-apparel-manufacturing/' },
    ],
  },
  {
    label: 'Retail & Hospitality',
    items: [
      { label: 'Apparel & Fashion', to: '/apparel-fashion/' },
      { label: 'Convenience Stores', to: '/convenience-stores/' },
      { label: 'E-commerce & Online Fulfillment', to: '/e-commerce-online-fulfillment/' },
      { label: 'Grocery Store & Supermarket', to: '/grocery-store-supermarket/' },
      { label: 'Hotel & Hospitality', to: '/hotel-hospitality/' },
      { label: 'Restaurants & Food Service', to: '/restaurants-food-service/' },
      { label: 'Retail', to: '/retail/' },
    ],
  },
  {
    label: 'Logistics & Supply Chain',
    items: [
      { label: 'Agriculture & Farm Supply', to: '/agriculture-farm-supply/' },
      { label: 'Cold Chain & Refrigerated Logistics', to: '/cold-chain-refrigerated-logistics/' },
      { label: 'Construction & Field Services', to: '/construction-field-services/' },
      { label: 'Freight & Shipping / Parcel Delivery', to: '/freight-shipping-parcel-delivery/' },
      { label: 'Postal Services', to: '/postal-services/' },
      { label: 'Third-Party Logistics (3PL)', to: '/third-party-logistics-3pl/' },
      { label: 'Warehousing & Distribution', to: '/warehousing-distribution/' },
    ],
  },
  {
    label: 'Public Sector, Healthcare & Finance',
    items: [
      { label: 'Banking & Financial Services', to: '/banking-financial-services/' },
      { label: 'Clinical & Diagnostic Laboratories', to: '/clinical-diagnostic-laboratories/' },
      { label: 'Dental Practices', to: '/dental-practices/' },
      { label: 'Education', to: '/education/' },
      { label: 'Government & Public Sector', to: '/government-public-sector/' },
      { label: 'Healthcare & Pharmaceutical', to: '/healthcare-pharmaceutical/' },
      { label: 'Law Enforcement & Evidence Management Barcode', to: '/law-enforcement-evidence-management-barcode/' },
      { label: 'Libraries', to: '/libraries/' },
    ],
  },
];

export const HELP_CENTER_MENU: NavCategoryGroup[] = [
  {
    label: 'Connect your scanner',
    items: [
      { label: 'Connect with the USB Dongle', to: '/help/connect-scanner-usb-dongle/' },
      { label: 'Connect via Bluetooth', to: '/help/connect-scanner-bluetooth/' },
    ],
  },
  {
    label: 'Use your scanner',
    items: [
      { label: 'Time Setting Page', to: '/time-setting-page/' },
    ],
  },
  {
    label: 'POS & Software',
    items: [
      { label: 'Shopify Compatibility', to: '/help/shopify-pos-barcode-scanner/' },
    ],
  },
  {
    label: 'Troubleshooting',
    items: [
      { label: 'Scanner Not Scanning', to: '/help/scanner-not-scanning/' },
      { label: 'Scanner Won’t Pair', to: '/help/scanner-wont-pair/' },
      { label: 'Scanner Not Charging', to: '/help/scanner-not-charging/' },
      { label: 'Scanner Wrong Characters', to: '/help/scanner-wrong-characters/' },
      { label: 'Scanner Hides On-Screen Keyboard', to: '/help/scanner-hides-on-screen-keyboard/' },
    ],
  },
  {
    label: 'Support & resources',
    items: [
      { label: 'User Manuals', to: '/user-manuals/' },
      { label: 'How to videos', to: '/how-to-videos/' },
      { label: 'FAQ', to: '/faqs/' },
      { label: 'Contact Us', to: '/contact/' },
    ],
  },
];

export const REGIONS = [
  {
    code: 'US' as const,
    label: 'United States',
    flag: '🇺🇸',
    flagSrc: '/media/us/2024/03/united-states-of-america.svg',
    href: '/?revisit=true',
  },
  {
    code: 'AU' as const,
    label: 'Australia',
    flag: '🇦🇺',
    flagSrc: '/media/us/2024/03/flag-2.svg',
    href: '/?region=au',
  },
  {
    code: 'UK' as const,
    label: 'United Kingdom',
    flag: '🇬🇧',
    flagSrc: '/media/us/2024/03/united-kingdom.svg',
    href: '/?region=uk',
  },
  {
    code: 'EU' as const,
    label: 'Europe',
    flag: '🇪🇺',
    flagSrc: '/media/us/2024/03/european-union.svg',
    href: '/?region=eu',
  },
  {
    code: 'CA' as const,
    label: 'Canada',
    flag: '🇨🇦',
    flagSrc: '/media/us/2024/03/flag.svg',
    href: '/?region=ca',
  },
  {
    code: 'JP' as const,
    label: 'Japan',
    flag: '🇯🇵',
    flagSrc: '/media/us/2024/03/japan.svg',
    href: '/?region=jp',
  },
];

export const FOOTER_ABOUT_LINKS: NavLinkItem[] = [
  { label: 'Our Story', to: '/our-story/' },
  { label: 'Our Partners', to: '/our-partners/' },
  { label: 'Company Overview', to: '/about-us/' },
  { label: 'Job Opportunities', to: '/job-opportunities/' },
  { label: 'Contact ScanAvenger', to: '/contact/' },
];

export const FOOTER_USEFUL_LINKS: NavLinkItem[] = [
  { label: 'Warranty', to: '/warranty/' },
  { label: 'Terms And Conditions', to: '/terms-and-conditions/' },
  { label: 'Privacy Policy', to: '/privacy-policy/' },
  { label: 'Return Policy', to: '/refunds-returns-policy/' },
];

export const FOOTER_SUPPORT_LINKS: NavLinkItem[] = [
  { label: 'User Manuals', to: '/user-manuals/' },
  { label: 'Contact', to: '/contact/' },
  { label: 'FAQ', to: '/faqs/' },
  { label: 'How To Videos', to: '/how-to-videos/' },
  { label: 'Become A Partner', to: '/become-a-partner/' },
];
