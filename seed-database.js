#!/usr/bin/env node

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, Timestamp } = require('firebase/firestore');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, 'client', '.env') });

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID
};

// Check if Firebase config is available
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error('❌ Firebase configuration not found!');
  console.log('Please run: node setup-firebase.js first');
  process.exit(1);
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Sample car data
const sampleCars = [
  {
    make: "Lexus",
    model: "RX 350",
    year: 2021,
    price: 42800,
    mileage: 28500,
    bodyType: "SUV",
    condition: "Excellent",
    availability: "Available",
    isActive: true,
    listedDate: Timestamp.now(),
    description: "Premium luxury SUV with advanced safety features and comfortable interior. Perfect for families who value both comfort and performance.",
    features: [
      "All-wheel drive",
      "Leather seats",
      "Navigation system",
      "Bluetooth connectivity",
      "Backup camera",
      "Heated seats",
      "Sunroof"
    ],
    images: [
      {
        url: "https://images.unsplash.com/photo-1549317331-3d2c2a5c0c8a?w=800",
        isPrimary: true,
        alt: "Lexus RX 350 front view"
      }
    ],
    location: "Toronto, Canada",
    transmission: "Automatic",
    fuelType: "Gasoline",
    color: "Pearl White",
    engine: "3.5L V6",
    drivetrain: "AWD"
  },
  {
    make: "Acura",
    model: "TLX",
    year: 2020,
    price: 25900,
    mileage: 35000,
    bodyType: "Sedan",
    condition: "Very Good",
    availability: "Available",
    isActive: true,
    listedDate: Timestamp.now(),
    description: "Sporty luxury sedan with excellent fuel economy and reliability. Ideal for professionals who want style and efficiency.",
    features: [
      "Front-wheel drive",
      "Heated seats",
      "Sunroof",
      "Premium audio system",
      "Lane departure warning",
      "Blind spot monitoring",
      "Adaptive cruise control"
    ],
    images: [
      {
        url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800",
        isPrimary: true,
        alt: "Acura TLX side view"
      }
    ],
    location: "Vancouver, Canada",
    transmission: "Automatic",
    fuelType: "Gasoline",
    color: "Modern Steel Metallic",
    engine: "2.4L 4-Cylinder",
    drivetrain: "FWD"
  },
  {
    make: "BMW",
    model: "X5",
    year: 2019,
    price: 38950,
    mileage: 42000,
    bodyType: "SUV",
    condition: "Good",
    availability: "Reserved",
    isActive: true,
    listedDate: Timestamp.now(),
    description: "Luxury SUV with powerful performance and premium amenities. Perfect for those who demand the best in automotive excellence.",
    features: [
      "All-wheel drive",
      "Leather interior",
      "Third-row seating",
      "Premium sound system",
      "Adaptive cruise control",
      "Panoramic sunroof",
      "Heated steering wheel"
    ],
    images: [
      {
        url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800",
        isPrimary: true,
        alt: "BMW X5 front view"
      }
    ],
    location: "Montreal, Canada",
    transmission: "Automatic",
    fuelType: "Gasoline",
    color: "Jet Black",
    engine: "3.0L 6-Cylinder",
    drivetrain: "AWD"
  },
  {
    make: "Mercedes-Benz",
    model: "C-Class",
    year: 2022,
    price: 45900,
    mileage: 18500,
    bodyType: "Sedan",
    condition: "Excellent",
    availability: "Available",
    isActive: true,
    listedDate: Timestamp.now(),
    description: "Luxury sedan with cutting-edge technology and elegant design. The perfect blend of performance and sophistication.",
    features: [
      "Rear-wheel drive",
      "MBUX infotainment system",
      "Ambient lighting",
      "Active safety features",
      "Premium materials",
      "Wireless charging",
      "Digital instrument cluster"
    ],
    images: [
      {
        url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800",
        isPrimary: true,
        alt: "Mercedes C-Class front view"
      }
    ],
    location: "Calgary, Canada",
    transmission: "Automatic",
    fuelType: "Gasoline",
    color: "Obsidian Black",
    engine: "2.0L 4-Cylinder Turbo",
    drivetrain: "RWD"
  },
  {
    make: "Audi",
    model: "Q7",
    year: 2021,
    price: 52900,
    mileage: 22000,
    bodyType: "SUV",
    condition: "Excellent",
    availability: "Available",
    isActive: true,
    listedDate: Timestamp.now(),
    description: "Premium SUV with advanced quattro all-wheel drive and luxury features. Built for those who appreciate German engineering.",
    features: [
      "Quattro AWD",
      "Virtual cockpit",
      "Panoramic sunroof",
      "Premium leather",
      "Advanced driver assistance",
      "Bose sound system",
      "Air suspension"
    ],
    images: [
      {
        url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800",
        isPrimary: true,
        alt: "Audi Q7 front view"
      }
    ],
    location: "Ottawa, Canada",
    transmission: "Automatic",
    fuelType: "Gasoline",
    color: "Glacier White",
    engine: "3.0L V6 Turbo",
    drivetrain: "AWD"
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting Firestore database seeding...');
    console.log('');
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const car of sampleCars) {
      try {
        const docRef = await addDoc(collection(db, 'cars'), car);
        console.log(`✅ Added: ${car.year} ${car.make} ${car.model} (ID: ${docRef.id})`);
        successCount++;
      } catch (error) {
        console.error(`❌ Failed to add ${car.year} ${car.make} ${car.model}:`, error.message);
        errorCount++;
      }
    }
    
    console.log('');
    console.log('📊 Seeding Results:');
    console.log(`✅ Successfully added: ${successCount} cars`);
    if (errorCount > 0) {
      console.log(`❌ Failed to add: ${errorCount} cars`);
    }
    console.log('');
    
    if (successCount > 0) {
      console.log('🎉 Database seeding completed successfully!');
      console.log('You can now view the cars in your application at http://localhost:3001');
    } else {
      console.log('❌ No cars were added. Please check your Firebase configuration.');
    }
    
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    console.log('');
    console.log('Troubleshooting:');
    console.log('1. Make sure your Firebase project is set up correctly');
    console.log('2. Ensure Firestore is enabled in your Firebase console');
    console.log('3. Check that your environment variables are correct');
    console.log('4. Verify your Firebase project has the correct permissions');
  }
}

// Run the seeding function
seedDatabase();
