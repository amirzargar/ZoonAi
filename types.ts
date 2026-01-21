
export enum AppTab {
  STYLING = 'STYLING',
  DISCOVERY = 'DISCOVERY',
  PLANNER = 'PLANNER',
  DASHBOARD = 'DASHBOARD',
  PROFILE = 'PROFILE'
}

export interface Salon {
  id: string;
  name: string;
  location: string;
  rating: number;
  specialty: string;
  verified: boolean;
  image: string;
  priceRange: '₹' | '₹₹' | '₹₹₹';
}

export interface BridalTask {
  id: string;
  task: string;
  completed: boolean;
  category: string;
}

export interface UserActivity {
  savedSalons: string[]; // IDs of saved salons
  searchHistory: string[];
  recentChoices: {
    lookType?: string;
    colorPalette?: string[];
  };
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  password?: string; // Optional because we might not want to send it to all components, but needed for registry
  type: 'Bride' | 'Professional' | 'Vendor';
  activity: UserActivity;
  preferences?: string; // AI generated summary of preferences
  avatar?: string; // Base64 or URL for profile picture
}
