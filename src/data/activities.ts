export type Category = 'Nature' | 'Sports' | 'Food' | 'Art' | 'Crafts' | 'Adventure';

export const categories: Category[] = [
  'Nature',
  'Sports',
  'Food',
  'Art',
  'Crafts',
  'Adventure',
];

export type Activity = {
  id: string;
  title: string;
  category: Category;
  time: string;
  location: string;
  duration: string;
  price: string;
  description: string;
};

export const activities: Activity[] = [
  {
    id: '3',
    title: 'Gingerbread Workshop',
    category: 'Food',
    time: 'Saturday at 14:00',
    location: 'Helsinki, Kamppi',
    duration: '2 hours',
    price: '€25',
    description: 'Decorate gingerbread cookies and meet new people in a relaxed workshop.',
  },
  {
    id: '1',
    title: 'Park walk',
    category: 'Nature',
    time: 'Saturday at 14:00',
    location: 'Kaivopuisto, Helsinki',
    duration: '1 hour',
    price: 'Free',
    description: 'Join a relaxed walk in Kaivopuisto and meet new people.',
  },
  {
    id: '2',
    title: 'Board game afternoon',
    category: 'Adventure',
    time: 'Sunday at 15:00',
    location: 'Oodi Central Library',
    duration: '2 hours',
    price: 'Free',
    description: 'Try some board games at Oodi. Beginners are welcome.',
  },
  {
    id: '4',
    title: 'Beginner badminton',
    category: 'Sports',
    time: 'Sunday at 12:00',
    location: 'Töölö Sports Hall',
    duration: '1 hour',
    price: '€5',
    description: 'Practice the basics in a friendly group.',
  },
  {
    id: '5',
    title: 'Gallery meetup',
    category: 'Art',
    time: 'Saturday at 16:00',
    location: 'Helsinki Art Museum',
    duration: '1 hour',
    price: 'Free',
    description: 'Explore an exhibition and share your favourite pieces.',
  },
  {
    id: '6',
    title: 'Paper craft meetup',
    category: 'Crafts',
    time: 'Sunday at 13:00',
    location: 'Oodi Central Library',
    duration: '1 hour',
    price: 'Free',
    description: 'Make a simple paper craft together. Materials are provided.',
  },
];
