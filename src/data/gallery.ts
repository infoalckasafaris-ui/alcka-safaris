import { images } from './images';

export type GalleryItem = {
  src: string;
  alt: string;
  category: string;
  span?: boolean;
};

export const galleryItems: GalleryItem[] = [
  { src: images.heroGorilla, alt: 'Mountain gorilla in Rwandan forest foliage', category: 'Wildlife', span: true },
  { src: images.savannaGiraffes, alt: 'Giraffes in Akagera savanna', category: 'Wildlife' },
  { src: images.kivuSunset, alt: 'Sunset over Lake Kivu, Rwanda', category: 'Landscapes' },
  { src: images.drumDance, alt: 'Traditional Rwandan drum and dance performance', category: 'Culture' },
  { src: images.canopyBridge, alt: 'Canopy walk bridge in Nyungwe rainforest', category: 'Landscapes', span: true },
  { src: images.kigaliSkyline, alt: 'Kigali city skyline', category: 'Cities' },
  { src: images.safariJeep, alt: 'Luxury safari vehicle in African landscape', category: 'Experiences' },
  { src: images.lionsResting, alt: 'Lions resting in Akagera National Park', category: 'Wildlife' },
  { src: images.travelersSavanna, alt: 'Happy travelers on safari in the savanna', category: 'Travelers', span: true },
  { src: images.rainforestAerial, alt: 'Aerial view of Nyungwe rainforest canopy', category: 'Landscapes' },
  { src: images.zebras, alt: 'Zebras grazing in the savanna', category: 'Wildlife' },
  { src: images.danceCeremony, alt: 'Traditional African dance ceremony in colorful costume', category: 'Culture' },
  { src: images.kivuIslands, alt: 'Lake Kivu islands under a vast sky', category: 'Landscapes' },
  { src: images.travelersJeep, alt: 'Travelers enjoying a safari jeep tour', category: 'Experiences' },
  { src: images.forestTrail, alt: 'Nature trail through lush rainforest', category: 'Landscapes' },
  { src: images.kigaliAerial, alt: 'Aerial view of Kigali\u2019s modern skyline', category: 'Cities', span: true },
  { src: images.gorillaTwo, alt: 'Two mountain gorillas in dense jungle foliage', category: 'Wildlife' },
  { src: images.travelersBeach, alt: 'Happy travelers relaxing by Lake Kivu', category: 'Travelers' },
];

export const galleryCategories = [
  'All',
  'Wildlife',
  'Landscapes',
  'Culture',
  'Cities',
  'Experiences',
  'Travelers',
];
