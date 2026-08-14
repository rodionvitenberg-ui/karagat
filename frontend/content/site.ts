export const site = {
  name: 'Karagat Hotel',
  nameRu: 'Отель Карагат',
  nameKy: 'Карагат мейманканасы',
  title: 'Karagat Hotel | Karakol, Kyrgyzstan',
  description:
    'A calm hotel in Karakol, Kyrgyzstan — mountains, lake, and warm hospitality at the foot of the Tien Shan.',
  /** Primary CTA — in-site booking page */
  bookUrl: '/book',
  /** Placeholder contact data — real values supplied by the client (Phase assets) */
  instagram: 'https://www.instagram.com/karagat_hotel/',
  mapsUrl: 'https://maps.app.goo.gl/placeholder-karakol',
  phone: '+996 000 000 000',
  phoneHref: 'tel:+996000000000',
  email: 'stay@karagat.kg',
  address: 'Karakol, Kyrgyzstan',
  checkIn: '14:00',
  checkOut: '12:00',
  nav: [
    { href: '/', label: 'Главная' },
    { href: '/rooms', label: 'Номера' },
    { href: '/gallery', label: 'Галерея' },
    { href: '/location', label: 'Расположение' },
    { href: '/about', label: 'О нас' },
  ],
  footerNav: [
    { href: '/rooms', label: 'Номера' },
    { href: '/gallery', label: 'Галерея' },
    { href: '/location', label: 'Расположение' },
    { href: '/about', label: 'О нас' },
  ],
} as const;