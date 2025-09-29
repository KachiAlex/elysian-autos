# Firebase Setup Guide for Elysian Brand Autos

## 🔥 Firebase Configuration Steps

### 1. Get Your Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `elysian-autos`
3. Go to **Project Settings** (gear icon)
4. Scroll down to **Your apps** section
5. Click **Web app** icon (`</>`) if you haven't created a web app yet
6. Register your app with a name like "Elysian Autos Web"
7. Copy the configuration object

### 2. Create Environment File

Create `client/.env` file with your Firebase configuration:

```env
REACT_APP_FIREBASE_API_KEY=your_actual_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=elysian-autos.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=elysian-autos
REACT_APP_FIREBASE_STORAGE_BUCKET=elysian-autos.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_actual_sender_id
REACT_APP_FIREBASE_APP_ID=your_actual_app_id
REACT_APP_FIREBASE_MEASUREMENT_ID=your_actual_measurement_id
```

### 3. Enable Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (for development)
4. Select a location (choose closest to your users)

### 4. Seed the Database

#### Option A: Using the Seeding Script

1. Update the Firebase config in `scripts/seed-firestore.js`
2. Install dependencies:
   ```bash
   cd scripts
   npm install
   ```
3. Run the seeding script:
   ```bash
   npm run seed
   ```

#### Option B: Manual Data Entry (Recommended for now)

1. Go to **Firestore Database** in Firebase Console
2. Click **Start collection**
3. Collection ID: `cars`
4. Add documents with the following structure:

**Document 1:**
- Document ID: `auto-generated`
- Fields:
  - `make` (string): "Lexus"
  - `model` (string): "RX 350"
  - `year` (number): 2021
  - `price` (number): 42800
  - `mileage` (number): 28500
  - `bodyType` (string): "SUV"
  - `condition` (string): "Excellent"
  - `availability` (string): "Available"
  - `isActive` (boolean): true
  - `listedDate` (timestamp): Click clock icon → "Set to server timestamp"
  - `description` (string): "Premium luxury SUV with advanced safety features"
  - `location` (string): "Toronto, Canada"
  - `transmission` (string): "Automatic"
  - `fuelType` (string): "Gasoline"
  - `color` (string): "Pearl White"
  - `engine` (string): "3.5L V6"
  - `drivetrain` (string): "AWD"

**Document 2:**
- Document ID: `auto-generated`
- Fields:
  - `make` (string): "Acura"
  - `model` (string): "TLX"
  - `year` (number): 2020
  - `price` (number): 25900
  - `mileage` (number): 35000
  - `bodyType` (string): "Sedan"
  - `condition` (string): "Very Good"
  - `availability` (string): "Available"
  - `isActive` (boolean): true
  - `listedDate` (timestamp): Click clock icon → "Set to server timestamp"
  - `description` (string): "Sporty luxury sedan with excellent fuel economy"
  - `location` (string): "Vancouver, Canada"
  - `transmission` (string): "Automatic"
  - `fuelType` (string): "Gasoline"
  - `color` (string): "Modern Steel Metallic"
  - `engine` (string): "2.4L 4-Cylinder"
  - `drivetrain` (string): "FWD"

**Document 3:**
- Document ID: `auto-generated`
- Fields:
  - `make` (string): "BMW"
  - `model` (string): "X5"
  - `year` (number): 2019
  - `price` (number): 38950
  - `mileage` (number): 42000
  - `bodyType` (string): "SUV"
  - `condition` (string): "Good"
  - `availability` (string): "Reserved"
  - `isActive` (boolean): true
  - `listedDate` (timestamp): Click clock icon → "Set to server timestamp"
  - `description` (string): "Luxury SUV with powerful performance"
  - `location` (string): "Montreal, Canada"
  - `transmission` (string): "Automatic"
  - `fuelType` (string): "Gasoline"
  - `color` (string): "Jet Black"
  - `engine` (string): "3.0L 6-Cylinder"
  - `drivetrain` (string): "AWD"

### 5. Test Your Application

1. Make sure your React app is running on `http://localhost:3001`
2. Open the application in your browser
3. Navigate to the **Catalog** page
4. You should see the cars you added to Firestore
5. Test the search and filter functionality

## 🔒 Security Rules (Optional)

For production, update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read access to cars collection
    match /cars/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Allow authenticated users to read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 🚀 Next Steps

1. **Test the application** - Browse cars, test search/filter
2. **Set up Git repository** - Initialize and push to remote
3. **Deploy to Firebase Hosting** - Make the app publicly accessible
4. **Add more features** - User authentication, car requests, etc.

## 📞 Support

If you encounter any issues:
1. Check the browser console for errors
2. Verify your Firebase configuration
3. Ensure Firestore is enabled and accessible
4. Check that your environment variables are correctly set
