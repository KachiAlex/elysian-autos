// Firestore Data Seeding Script
// Run this script to populate your Firestore database with sample car data

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, Timestamp } = require('firebase/firestore');

// Firebase configuration - replace with your actual config
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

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
    description: "Premium luxury SUV with advanced safety features and comfortable interior.",
    features: [
      "All-wheel drive",
      "Leather seats",
      "Navigation system",
      "Bluetooth connectivity",
      "Backup camera"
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
    description: "Sporty luxury sedan with excellent fuel economy and reliability.",
    features: [
      "Front-wheel drive",
      "Heated seats",
      "Sunroof",
      "Premium audio",
      "Lane departure warning"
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
    description: "Luxury SUV with powerful performance and premium amenities.",
    features: [
      "All-wheel drive",
      "Leather interior",
      "Third-row seating",
      "Premium sound system",
      "Adaptive cruise control"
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
    description: "Luxury sedan with cutting-edge technology and elegant design.",
    features: [
      "Rear-wheel drive",
      "MBUX infotainment",
      "Ambient lighting",
      "Active safety features",
      "Premium materials"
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
    description: "Premium SUV with advanced quattro all-wheel drive and luxury features.",
    features: [
      "Quattro AWD",
      "Virtual cockpit",
      "Panoramic sunroof",
      "Premium leather",
      "Advanced driver assistance"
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
    console.log('Starting Firestore seeding...');
    
    for (const car of sampleCars) {
      const docRef = await addDoc(collection(db, 'cars'), car);
      console.log(`Added car: ${car.year} ${car.make} ${car.model} with ID: ${docRef.id}`);
    }
    
    console.log('✅ Successfully seeded Firestore database with sample car data!');
    console.log('You can now view the cars in your application.');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    console.log('\nMake sure to:');
    console.log('1. Update the Firebase configuration in this script');
    console.log('2. Ensure your Firebase project is set up correctly');
    console.log('3. Check that Firestore is enabled in your Firebase console');
  }
}

// Run the seeding function
seedDatabase();
