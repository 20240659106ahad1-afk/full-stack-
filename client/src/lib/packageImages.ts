const packageImages: Record<string, string> = {
  // Barishal
  'Southern Delta Escape': 'https://images.pexels.com/photos/39164230/pexels-photo-39164230.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Floating Market Tour': 'https://images.pexels.com/photos/16252643/pexels-photo-16252643.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Durga Sagar and Bhola Trip': 'https://images.pexels.com/photos/9487658/pexels-photo-9487658.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  // Khulna
  'Sundarbans Adventure': 'https://images.pexels.com/photos/38789847/pexels-photo-38789847.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Bagerhat Heritage Tour': 'https://images.pexels.com/photos/33454440/pexels-photo-33454440.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Tagore Literary Trail': 'https://images.pexels.com/photos/2923463/pexels-photo-2923463.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  // Sylhet
  'Sylhet Tea Garden & Waterfall Tour': 'https://images.pexels.com/photos/35371178/pexels-photo-35371178.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  // Chittagong
  'Chittagong Hill Tracts Adventure': 'https://images.pexels.com/photos/37187163/pexels-photo-37187163.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  // Dhaka
  'Dhaka Heritage & City Tour': 'https://images.pexels.com/photos/11576092/pexels-photo-11576092.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  // Rajshahi
  'Rajshahi Mango Orchard & River Tour': 'https://images.pexels.com/photos/39733852/pexels-photo-39733852.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  // Rangpur
  'Rangpur Tajhat Palace & Countryside': 'https://images.pexels.com/photos/30280671/pexels-photo-30280671.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  // Mymensingh
  'Mymensingh Brahmaputra River Trip': 'https://images.pexels.com/photos/35806690/pexels-photo-35806690.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
}

export function getTourPackageImage(title: string): string {
  return packageImages[title] || 'https://images.pexels.com/photos/39164230/pexels-photo-39164230.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
}
