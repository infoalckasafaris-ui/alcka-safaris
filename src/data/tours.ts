import { images } from './images';

export type Tour = {
  slug: string;
  title: string;
  duration: string;
  durationDays: number;
  tagline: string;
  description: string;
  image: string;
  gallery: string[];
  includes: string[];
  itinerary: { day: string; title: string; detail: string }[];
  highlights: string[];
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  bestFor: string;
};

export const tours: Tour[] = [
  {
    slug: 'gorilla-trekking-experience',
    title: 'Gorilla Trekking Experience',
    duration: '2 Days',
    durationDays: 2,
    tagline: 'Come face to face with the majestic mountain gorillas of Volcanoes National Park.',
    description:
      'A once-in-a-lifetime journey into the bamboo forests of the Virunga Mountains. Track a habituated gorilla family alongside expert guides, spend an unforgettable hour in their presence, and unwind each evening in a luxury lodge beneath the volcanoes.',
    image: images.heroGorilla,
    gallery: [images.heroGorilla, images.gorillaFoliage, images.gorillaKinigi, images.gorillaTwo],
    includes: [
      'Luxury accommodation',
      'Professional guide',
      'Private 4x4 transport',
      'All meals',
      'Gorilla trekking permit',
      'Park entry fees',
    ],
    highlights: [
      'Spend one hour with a wild mountain gorilla family',
      'Trek through the lush bamboo forests of Volcanoes National Park',
      'Stay in a premium eco-lodge with volcano views',
      'Learn from seasoned Rwandan trackers',
    ],
    itinerary: [
      {
        day: 'Day 1',
        title: 'Arrival & Transfer to Volcanoes',
        detail:
          'Meet your private guide in Kigali and enjoy a scenic 2.5-hour drive north to Musanze. After a briefing at park headquarters, settle into your luxury lodge with views of the Virunga volcanoes and enjoy a welcome dinner.',
      },
      {
        day: 'Day 2',
        title: 'Gorilla Trek & Return to Kigali',
        detail:
          'After an early breakfast, head to the trailhead for your trek. Hike through bamboo and rainforest with expert trackers until you meet your gorilla family. Spend a magical hour observing them before descending and transferring back to Kigali.',
      },
    ],
    difficulty: 'Challenging',
    bestFor: 'Wildlife lovers & photographers',
  },
  {
    slug: 'akagera-wildlife-safari',
    title: 'Akagera Wildlife Safari',
    duration: '3 Days',
    durationDays: 3,
    tagline: 'Classic savanna game drives and a serene boat safari in Rwanda\u2019s largest national park.',
    description:
      'Akagera National Park blends savanna, wetland, and woodland across a stunning landscape. Explore on morning and evening game drives, glide along Lake Ihema on a boat safari, and capture Africa\u2019s iconic wildlife from dedicated photography stops.',
    image: images.savannaGiraffes,
    gallery: [images.savannaGiraffes, images.lionsResting, images.zebras, images.safariJeep],
    includes: [
      'Luxury lodge accommodation',
      'Morning & evening game drives',
      'Boat safari on Lake Ihema',
      'Professional guide',
      'All meals & park fees',
      'Photography stops',
    ],
    highlights: [
      'Spot the Big Five across Akagera\u2019s savanna',
      'Boat safari past hippos, crocodiles & waterbirds',
      'Sunset game drive with golden-hour photography',
      'Stay in a tented luxury lodge overlooking the plains',
    ],
    itinerary: [
      {
        day: 'Day 1',
        title: 'Transfer to Akagera & Evening Drive',
        detail:
          'Depart Kigali for the short drive to Akagera. Check into your luxury tented lodge, then head out for an evening game drive as the sun dips over the savanna.',
      },
      {
        day: 'Day 2',
        title: 'Full-Day Game Drives & Boat Safari',
        detail:
          'Rise early for a morning game drive when wildlife is most active. After lunch, take a boat safari on Lake Ihema to see hippos and crocodiles up close before a final evening drive.',
      },
      {
        day: 'Day 3',
        title: 'Sunrise Drive & Return',
        detail:
          'Enjoy one last sunrise game drive and a hearty breakfast before the scenic return to Kigali, arriving by early afternoon.',
      },
    ],
    difficulty: 'Easy',
    bestFor: 'Families & first-time safari goers',
  },
  {
    slug: 'kigali-city-tour',
    title: 'Kigali City Tour',
    duration: '1 Day',
    durationDays: 1,
    tagline: 'Uncover the culture, history, and flavor of one of Africa\u2019s cleanest, greenest capitals.',
    description:
      'A full-day immersion in Kigali\u2019s vibrant culture. Visit the moving Kigali Genocide Memorial, browse contemporary art galleries, explore bustling local markets, taste locally roasted coffee, and end with fine dining at a top Rwandan restaurant.',
    image: images.kigaliSkyline,
    gallery: [images.kigaliSkyline, images.kigaliAerial, images.kigaliRooftops, images.kigaliDay],
    includes: [
      'Private city guide',
      'Air-conditioned transport',
      'Kigali Genocide Memorial entry',
      'Art gallery visits',
      'Coffee tasting experience',
      'Fine dining lunch',
    ],
    highlights: [
      'Pay respects at the Kigali Genocide Memorial',
      'Discover contemporary Rwandan art at local galleries',
      'Bargain for crafts at Kimisagara & Nyamirambo markets',
      'Sample award-winning Rwandan coffee',
    ],
    itinerary: [
      {
        day: 'Day 1',
        title: 'A Full Day in the Capital',
        detail:
          'Begin at the Kigali Genocide Memorial, then visit the Niyo Art Gallery and Inema Arts Center. Stroll through local markets, enjoy a coffee tasting, and finish with a refined dinner at a top Kigali restaurant.',
      },
    ],
    difficulty: 'Easy',
    bestFor: 'Culture enthusiasts & transit travelers',
  },
  {
    slug: 'lake-kivu-escape',
    title: 'Lake Kivu Escape',
    duration: '3 Days',
    durationDays: 3,
    tagline: 'Sun-drenched relaxation on the serene shores of one of Africa\u2019s Great Lakes.',
    description:
      'Unwind on the shores of Lake Kivu, a shimmering expanse surrounded by terraced hills. Relax on sandy beaches, cruise to Napoleone and Amahoro Islands, swim in the warm volcanic waters, and enjoy a sunset dinner overlooking the lake.',
    image: images.kivuSunset,
    gallery: [images.kivuSunset, images.kivuIslands, images.travelersBeach, images.travelersPicnic],
    includes: [
      'Lakefront luxury accommodation',
      'Boat cruise to the islands',
      'Beach relaxation time',
      'Sunset dinner experience',
      'Private transfer from Kigali',
      'Daily breakfast',
    ],
    highlights: [
      'Cruise to Napoleone & Amahoro Islands',
      'Swim in the warm, crystal-clear waters',
      'Watch the sun melt into the lake on a sunset cruise',
      'Stroll the palm-lined promenade of Rubavu',
    ],
    itinerary: [
      {
        day: 'Day 1',
        title: 'Scenic Transfer to Lake Kivu',
        detail:
          'Drive west from Kigali through the hills to Rubavu (Gisenyi) on Lake Kivu\u2019s northern shore. Check into your lakefront lodge and unwind as the sun sets over the water.',
      },
      {
        day: 'Day 2',
        title: 'Islands & Sunset Cruise',
        detail:
          'After a leisurely breakfast, board a boat to explore Napoleone Island and its colony of fruit bats, plus Amahoro Island for swimming. Return for a sunset dinner on the shore.',
      },
      {
        day: 'Day 3',
        title: 'Beach Morning & Return',
        detail:
          'Enjoy a relaxed morning by the water or a kayaking paddle before the scenic return to Kigali.',
      },
    ],
    difficulty: 'Easy',
    bestFor: 'Couples & relaxation seekers',
  },
  {
    slug: 'nyungwe-forest-adventure',
    title: 'Nyungwe Forest Adventure',
    duration: '2 Days',
    durationDays: 2,
    tagline: 'Walk above the canopy and track chimpanzees in one of Africa\u2019s oldest rainforests.',
    description:
      'Nyungwe is a montane rainforest older than the Ice Age, home to 13 primate species and over 300 birds. Walk the suspended canopy bridge 50 metres above the forest floor, track playful chimpanzees at dawn, and follow nature trails through ancient trees.',
    image: images.canopyBridge,
    gallery: [images.canopyBridge, images.rainforestAerial, images.forestTrail, images.rainforestGreen],
    includes: [
      'Canopy walk experience',
      'Chimpanzee tracking permit',
      'Nature trail guided walk',
      'Bird watching session',
      'Forest lodge accommodation',
      'All meals & transport',
    ],
    highlights: [
      'Walk the 200m suspended canopy bridge',
      'Track chimpanzees at first light',
      'Spot rare birds including the Ruwenzori turaco',
      'Hike through Africa\u2019s oldest montane rainforest',
    ],
    itinerary: [
      {
        day: 'Day 1',
        title: 'Canopy Walk & Forest Trails',
        detail:
          'Transfer from Kigali to Nyungwe with scenic stops along the way. Arrive for the famous canopy walk suspended above the rainforest, then a guided nature trail before dinner at your forest lodge.',
      },
      {
        day: 'Day 2',
        title: 'Chimpanzee Tracking & Return',
        detail:
          'Wake before dawn to track chimpanzees as they wake and call through the forest. After the trek, enjoy breakfast and bird watching before returning to Kigali.',
      },
    ],
    difficulty: 'Moderate',
    bestFor: 'Nature lovers & adventure seekers',
  },
  {
    slug: 'rwanda-highlights',
    title: 'Rwanda Highlights',
    duration: '7 Days',
    durationDays: 7,
    tagline: 'The complete luxury journey across the Land of a Thousand Hills.',
    description:
      'Our flagship itinerary weaves together the very best of Rwanda in seven unforgettable days. Trek mountain gorillas, safari through Akagera, walk the Nyungwe canopy, relax on Lake Kivu, and discover Kigali \u2014 all in seamless luxury with a private guide.',
    image: images.heroLandscape,
    gallery: [
      images.heroGorilla,
      images.savannaGiraffes,
      images.kivuSunset,
      images.canopyBridge,
      images.kigaliSkyline,
      images.drumDance,
    ],
    includes: [
      'All luxury accommodation',
      'Private guide & 4x4 vehicle',
      'Gorilla & chimpanzee permits',
      'All park entry fees',
      'Boat safari on Lake Ihema',
      'Lake Kivu sunset cruise',
      'Cultural performance',
      'All meals & transfers',
    ],
    highlights: [
      'Gorilla trekking in Volcanoes National Park',
      'Big Five game drives in Akagera',
      'Canopy walk & chimp tracking in Nyungwe',
      'Lake Kivu relaxation & island cruise',
      'Kigali city & cultural immersion',
      'Traditional Intore dance performance',
    ],
    itinerary: [
      {
        day: 'Day 1',
        title: 'Arrival in Kigali',
        detail:
          'Arrive at Kigali International Airport, meet your private guide, and enjoy a welcome dinner with a city overview.',
      },
      {
        day: 'Day 2',
        title: 'Kigali City & Transfer to Volcanoes',
        detail:
          'Morning city tour including the Genocide Memorial, then drive north to Musanze and your luxury lodge beneath the volcanoes.',
      },
      {
        day: 'Day 3',
        title: 'Gorilla Trekking',
        detail:
          'Full-day gorilla trekking experience in Volcanoes National Park with expert trackers and a celebratory dinner.',
      },
      {
        day: 'Day 4',
        title: 'Lake Kivu',
        detail:
          'Scenic drive to Lake Kivu. Afternoon boat cruise to the islands and a sunset dinner on the shore.',
      },
      {
        day: 'Day 5',
        title: 'Nyungwe Canopy & Culture',
        detail:
          'Travel south to Nyungwe for the canopy walk, forest trails, and an evening Intore dance performance.',
      },
      {
        day: 'Day 6',
        title: 'Chimpanzee Tracking & Akagera',
        detail:
          'Early chimpanzee tracking in Nyungwe, then transfer east to Akagera for an evening game drive.',
      },
      {
        day: 'Day 7',
        title: 'Akagera Safari & Departure',
        detail:
          'Morning game drive and boat safari, then return to Kigali for departure or onward travel.',
      },
    ],
    difficulty: 'Moderate',
    bestFor: 'Travelers who want it all',
  },
];

export const getTour = (slug: string): Tour | undefined =>
  tours.find((t) => t.slug === slug);
