
import { User, Product, Tournament } from './types';

// Password simulation: In this app, we compare b64 encoded strings for 'hash' verification
const hash = (p: string) => btoa(p);

export const INITIAL_USERS: User[] = [
  {
    _id: 'admin-1',
    username: 'Law8x1',
    email: 'Law8x1@Admin2026',
    // Fix: Changed 'password' to 'password_hash' to align with the User interface definition
    password_hash: hash('Law8x1@Admin2026'),
    mobile: '0000000000', // Added mandatory mobile field
    balance: 0,
    isBlocked: false,
    role: 'admin',
    // Fix: Convert numeric timestamp to ISO string as required by the User interface
    created_at: new Date(1672531200000).toISOString()
  },
  {
    _id: 'user-1',
    username: 'GamerPro',
    email: 'user@gmail.com',
    // Fix: Changed 'password' to 'password_hash' to align with the User interface definition
    password_hash: hash('password123'),
    mobile: '9876543210',
    balance: 5000,
    isBlocked: false,
    role: 'user',
    // Fix: Convert numeric timestamp to ISO string as required by the User interface
    created_at: new Date(1672531200000).toISOString()
  },
  {
    _id: 'free-user',
    username: 'Free',
    email: 'free@law8x1.com',
    mobile: '7797547478',
    // Fix: Added missing 'password_hash' property to satisfy the User interface requirement
    password_hash: hash('password123'),
    balance: 0,
    isBlocked: false,
    role: 'user',
    // Fix: Convert numeric timestamp to ISO string as required by the User interface
    created_at: new Date(1672531200000).toISOString()
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    _id: 'p-1',
    name: 'Free Fire 100 Diamonds',
    price: 80,
    category: 'Free Fire',
    image: 'https://picsum.photos/seed/ff1/400/300',
    description: 'Instant diamond top-up for your Free Fire account.'
  },
  {
    _id: 'p-airdrop-1',
    name: 'Special Airdrop ₹29',
    price: 29,
    category: 'Airdrop',
    image: 'https://picsum.photos/seed/airdrop1/400/300',
    description: 'Special Airdrop containing rare bundles and emotes. (Account Login Required)'
  },
  {
    _id: 'p-2',
    name: 'PUBG Mobile 60 UC',
    price: 75,
    category: 'PUBG',
    image: 'https://picsum.photos/seed/pubg1/400/300',
    description: 'Get 60 UC instantly in your PUBG account.'
  }
];

export const INITIAL_TOURNAMENTS: Tournament[] = [
  {
    _id: 't-1',
    name: 'Weekly FF Showdown',
    banner: 'https://picsum.photos/seed/tourney1/800/400',
    time: '2023-11-20 18:00',
    entryFee: 50,
    joinedUsers: [],
    roomId: '',
    roomPassword: ''
  }
];
