/**
 * Hero images for each tour package.
 *
 * Keys must match the package names seeded in `seed.sql`. The server may also
 * supply `image_url` on a package, which always wins over this fallback map.
 */
const packageImages: Record<string, string> = {
  // Barishal
  'Southern Delta Escape': '/images/floating-market.jpg',
  'Floating Market Tour': '/images/floating-market.jpg',
  'Durga Sagar and Bhola Trip': '/images/durga-sagar.jpg',
  // Chattogram
  'Sea and Beach Getaway': '/images/cox-bazar-beach.jpg',
  'Hill Tracts Explorer': '/images/kaptai-lake.jpg',
  'Island Escape': '/images/saint-martin.jpg',
  // Dhaka
  'Old Dhaka Heritage Walk': '/images/lalbagh-fort.jpg',
  'Sonargaon Day Trip': '/images/panam-nagar.jpg',
  'Modern Dhaka City Tour': '/images/parliament-house.jpg',
  // Khulna
  'Sundarbans Adventure': '/images/sundarbans.jpg',
  'Bagerhat Heritage Tour': '/images/kantajew-temple.jpg',
  'Tagore Literary Trail': '/images/shilaidaha.jpg',
  // Mymensingh
  'Garo Hills Border Trip': '/images/brahmaputra.jpg',
  'Heritage and Art Tour': '/images/lalbagh-fort.jpg',
  'River and Village Tour': '/images/brahmaputra.jpg',
  // Rajshahi
  'Varendra Heritage Trail': '/images/paharpur-vihara.jpg',
  'Paharpur and Mahasthangarh Tour': '/images/paharpur-vihara.jpg',
  'Padma Riverside Tour': '/images/padma-garden.jpg',
  // Rangpur
  'Rangpur Heritage Tour': '/images/tajhat-palace.jpg',
  'Dinajpur Temple Trail': '/images/puthia-temple.jpg',
  'Tea Garden and Border Trip': '/images/tetulia-tea-garden.jpg',
  // Sylhet
  'Sylhet Highlights': '/images/jaflong.jpg',
  'Tea Garden Tour': '/images/sreemangal-tea-garden.jpg',
  'Haor Adventure': '/images/kuakata-beach.jpg',
}

const FALLBACK_IMAGE = '/images/floating-market.jpg'

export function getTourPackageImage(title: string): string {
  return packageImages[title] || FALLBACK_IMAGE
}
