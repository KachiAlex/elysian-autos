# Elysian Brand Autos eCommerce Platform

**Imported Excellence from Canada** — Curated selection, transparent inspections, secure checkout.

## 🚗 Project Overview

Elysian Brand Autos provides a seamless online platform for buyers in Nigeria (and beyond) to access the latest vehicles imported from Canada. The platform serves as a one-stop solution for browsing available cars, booking inspections, making payments, rating transactions, and requesting specific vehicles not currently in stock.

## ✨ Key Features

### Customer Features
- **🚙 Car Catalog**: Browse cars by make, model, year, mileage, and price
- **🔍 Search & Filter**: Advanced filtering by brand, price range, body type, condition
- **📝 Car Request Form**: Specify desired cars (even if not listed)
- **📅 Schedule Inspection**: Book physical inspection or virtual viewing
- **💳 Secure Payment**: Multiple payment options with escrow protection
- **⭐ Transaction Rating**: Rate and review purchase experience
- **👤 User Account**: Profile, saved cars, transaction history

### Admin Features
- **📦 Inventory Management**: Upload cars with details, images, availability
- **📊 Order Management**: Track purchases, inspections, payments
- **📋 Customer Requests**: Handle custom requests and respond
- **📈 Analytics Dashboard**: Sales reports, insights, behavior analysis

## 🛠 Technology Stack

- **Frontend**: React.js with TypeScript, Styled Components, Framer Motion
- **Backend**: Node.js + Express with MongoDB
- **Authentication**: JWT-based authentication
- **Payments**: Paystack/Flutterwave/Stripe integration
- **Cloud**: AWS/Google Cloud with CDN
- **Security**: Helmet, CORS, Rate limiting

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd elysian-auto
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Set up environment variables**
```bash
# Copy environment files
cp server/env.example server/.env
cp client/env.example client/.env

# Edit the .env files with your configuration
```

4. **Start development servers**
```bash
npm run dev
```

5. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## 📁 Project Structure

```
elysian-auto/
├── client/                 # React.js frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── styles/        # Global styles and theme
│   │   └── App.tsx        # Main app component
├── server/                 # Node.js backend
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/         # Custom middleware
│   ├── utils/             # Utility functions
│   └── server.js          # Main server file
├── package.json           # Root package.json
└── README.md              # This file
```

## 🔧 Development

### Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run client` - Start only the React frontend
- `npm run server` - Start only the Node.js backend
- `npm run build` - Build the React app for production
- `npm run install-all` - Install dependencies for both client and server

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

#### Cars
- `GET /api/cars` - Get all cars with filtering
- `GET /api/cars/:id` - Get single car details
- `GET /api/cars/featured/list` - Get featured cars
- `GET /api/cars/latest/list` - Get latest arrivals

#### Car Requests
- `POST /api/requests` - Create car request
- `GET /api/requests/my-requests` - Get user's requests

#### Inspections
- `POST /api/inspections/schedule` - Schedule inspection
- `GET /api/inspections/my-inspections` - Get user's inspections

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface with purple and yellow branding
- **Responsive**: Mobile-first design that works on all devices
- **Accessibility**: WCAG compliant with proper ARIA labels
- **Animations**: Smooth transitions with Framer Motion
- **Dark Mode**: Coming soon

## 🔒 Security Features

- **Authentication**: JWT-based secure authentication
- **Authorization**: Role-based access control (Customer, Admin, Staff)
- **Data Protection**: Input validation and sanitization
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS**: Proper cross-origin resource sharing
- **Helmet**: Security headers protection

## 📊 Database Schema

### Users
- Personal information (name, email, phone)
- Authentication data
- Preferences and settings
- Saved cars and favorites

### Cars
- Vehicle specifications
- Pricing and availability
- Images and media
- Location and import details

### Car Requests
- User specifications
- Budget and timeline
- Status and admin responses

### Inspections
- Scheduling information
- Results and documentation
- Communication history

## 🚀 Deployment

### Environment Variables

#### Server (.env)
```env
MONGODB_URI=mongodb://localhost:27017/elysian-autos
JWT_SECRET=your-super-secret-jwt-key
CLIENT_URL=http://localhost:3000
PORT=5000
NODE_ENV=development
```

#### Client (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
```

### Production Deployment

1. **Build the application**
```bash
npm run build
```

2. **Set up production environment variables**

3. **Deploy to your preferred platform**
   - Vercel (Frontend)
   - Heroku (Backend)
   - AWS/GCP/Azure

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email info@elysianautos.com or join our Slack channel.

## 🎯 Roadmap

- [x] Project setup and structure
- [x] Frontend development (React.js)
- [x] Backend development (Node.js/Express)
- [x] User authentication
- [x] Car catalog and search
- [x] Car request system
- [ ] Inspection scheduling
- [ ] Payment integration
- [ ] Admin dashboard
- [ ] Testing and deployment
- [ ] Mobile app (React Native)
- [ ] Advanced analytics
- [ ] AI-powered recommendations

---

**Made with ❤️ by the Elysian Brand Autos Team**
