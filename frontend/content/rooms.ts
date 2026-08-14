/** Placeholder room data for Karagat Hotel (KGS per night). */
import { media } from "./context";
export interface RoomPlaceholder {
  slug: string;
  name: string;
  short: string;
  capacity: { adults: number; children: number };
  sizeM2: number;
  beds: string;
  amenities: string[];
  pricePerNight: number;
  currency: string;
  discountBadge?: string;
  image: string;
  alt: string;
}

export const roomsPlaceholder: RoomPlaceholder[] = [
  {
    slug: "standard",
    name: "Стандартный номер",
    short: "Уютный номер для двоих.",
    capacity: { adults: 2, children: 0 },
    sizeM2: 18,
    beds: "Queen-size кровать",
    amenities: ["Отопление", "Бесплатный Wi-Fi", "Балкон", "Телевизор"],
    pricePerNight: 3500,
    currency: "KGS",
    image: media.rooms.types.standard.src,
    alt: "Стандартный номер отеля Карагат",
  },
  {
    slug: "deluxe",
    name: "Улучшенный номер",
    short: "Больше пространства, вид на горы.",
    capacity: { adults: 2, children: 1 },
    sizeM2: 24,
    beds: "King-size кровать + диван",
    amenities: ["Отопление", "Бесплатный Wi-Fi", "Вид на горы", "Телевизор", "Мини-бар"],
    pricePerNight: 5000,
    currency: "KGS",
    discountBadge: "Раннее бронирование −10%",
    image: media.rooms.types.deluxe.src,
    alt: "Улучшенный номер отеля Карагат",
  },
  {
    slug: "suite",
    name: "Люкс",
    short: "Отдельная гостиная для долгого отдыха.",
    capacity: { adults: 3, children: 1 },
    sizeM2: 40,
    beds: "King-size кровать + диван",
    amenities: ["Отопление", "Бесплатный Wi-Fi", "Терраса", "Телевизор", "Мини-бар", "Кофемашина"],
    pricePerNight: 7500,
    currency: "KGS",
    image: media.rooms.types.suite.src,
    alt: "Люкс отеля Карагат",
  },
  {
    slug: "family",
    name: "Семейный номер",
    short: "Комфортно для всей семьи.",
    capacity: { adults: 2, children: 2 },
    sizeM2: 32,
    beds: "Queen-size + две односпальные",
    amenities: ["Отопление", "Бесплатный Wi-Fi", "Балкон", "Телевизор", "Детская кроватка"],
    pricePerNight: 6000,
    currency: "KGS",
    discountBadge: "Длительное проживание −15%",
    image: media.rooms.types.family.src,
    alt: "Семейный номер отеля Карагат",
  },
];