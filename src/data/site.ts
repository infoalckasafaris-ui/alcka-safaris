import { images } from './images';

export const testimonials = [
  {
    name: 'Emily',
    country: 'Canada',
    rating: 5,
    quote:
      'Our gorilla trekking adventure exceeded every expectation. Every detail was perfectly organized, from the luxury lodge to the expert guides. An experience we will treasure forever.',
    avatar: images.travelersSavanna,
  },
  {
    name: 'Michael',
    country: 'Germany',
    rating: 5,
    quote:
      'The best safari experience we have ever had. Akagera was breathtaking and the team made us feel like family from the moment we landed in Kigali.',
    avatar: images.travelersJeep,
  },
  {
    name: 'Sarah',
    country: 'Australia',
    rating: 5,
    quote:
      'Beautiful people, incredible landscapes, unforgettable memories. Alcka Safaris & Tours turned our dream Rwanda trip into a flawless reality.',
    avatar: images.travelersBeach,
  },
  {
    name: 'David',
    country: 'United Kingdom',
    rating: 5,
    quote:
      'Professional guides and exceptional service throughout. The attention to detail and genuine Rwandan hospitality made this the trip of a lifetime.',
    avatar: images.travelersPicnic,
  },
];

// Home page stats and "Why Travel With Us" features moved to the CMS
// (home_stats / home_features tables, see src/lib/hooks.ts useHomeStats()/
// useHomeFeatures()) so an admin can edit them without a code change.
