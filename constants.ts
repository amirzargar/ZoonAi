
import { Salon, BridalTask } from './types';

export const INITIAL_SALONS: Salon[] = [
  {
    id: '1',
    name: 'Royal Heritage Salon',
    location: 'Rajbagh, Srinagar',
    rating: 4.8,
    specialty: 'Traditional Bridal & Tilla Makeovers',
    verified: true,
    image: 'https://picsum.photos/seed/salon1/400/300',
    priceRange: '₹₹₹'
  },
  {
    id: '2',
    name: 'Modern Edge Studio',
    location: 'Karan Nagar, Srinagar',
    rating: 4.5,
    specialty: 'Contemporary Styling & Hair Tech',
    verified: true,
    image: 'https://picsum.photos/seed/salon2/400/300',
    priceRange: '₹₹'
  },
  {
    id: '3',
    name: 'Gulmarg Glow Artistry',
    location: 'Lal Chowk, Srinagar',
    rating: 4.9,
    specialty: 'HD Bridal Makeup & Grooming',
    verified: true,
    image: 'https://picsum.photos/seed/salon3/400/300',
    priceRange: '₹₹₹'
  },
  {
    id: '4',
    name: 'Zaras Mobile Artistry',
    location: 'Valley Wide (Freelance)',
    rating: 4.7,
    specialty: 'Destination Bridal & Nikah Looks',
    verified: true,
    image: 'https://picsum.photos/seed/mua1/400/300',
    priceRange: '₹₹'
  }
];

export const BRIDAL_PLAN_DEFAULT: BridalTask[] = [
  { id: '1', task: 'Finalize Nikah Venue', completed: false, category: 'Venue' },
  { id: '2', task: 'Book AI-Verified MUA', completed: false, category: 'Beauty' },
  { id: '3', task: 'Select Traditional Pheran Design', completed: false, category: 'Apparel' },
  { id: '4', task: 'Skin Care Routine Setup', completed: false, category: 'Wellness' },
  { id: '5', task: 'Finalize Mehndi Artist', completed: false, category: 'Beauty' }
];
