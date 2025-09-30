import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { collection, query, where, orderBy, limit as fbLimit, getDocs } from 'firebase/firestore';
import { firebaseDb } from '../lib/firebase';
import { FiArrowRight, FiStar, FiMapPin, FiCalendar, FiShield } from 'react-icons/fi';

const HomeContainer = styled.div`
  min-height: 100vh;
`;

const HeroSection = styled.section`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary} 0%, ${({ theme }) => theme.colors.primaryDark} 100%);
  color: ${({ theme }) => theme.colors.white};
  padding: ${({ theme }) => theme.spacing['4xl']} 0;
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
    opacity: 0.3;
  }
`;

const HeroContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.md};
  position: relative;
  z-index: 1;
`;

const HeroTitle = styled(motion.h1)`
  font-size: ${({ theme }) => theme.fontSizes['6xl']};
  font-weight: ${({ theme }) => theme.fontWeights.extrabold};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  line-height: 1.1;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: ${({ theme }) => theme.fontSizes['4xl']};
  }
`;

const HeroSubtitle = styled(motion.p)`
  font-size: ${({ theme }) => theme.fontSizes.xl};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
  opacity: 0.9;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: ${({ theme }) => theme.fontSizes.lg};
  }
`;

const HeroButtons = styled(motion.div)`
  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
  justify-content: center;
  flex-wrap: wrap;
`;

const HeroButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.lg} ${({ theme }) => theme.spacing['2xl']};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-decoration: none;
  transition: all ${({ theme }) => theme.transitions.normal};
  font-size: ${({ theme }) => theme.fontSizes.lg};

  &.btn-primary {
    background-color: ${({ theme }) => theme.colors.secondary};
    color: ${({ theme }) => theme.colors.white};

    &:hover {
      background-color: ${({ theme }) => theme.colors.secondaryDark};
      transform: translateY(-2px);
      box-shadow: ${({ theme }) => theme.shadows.xl};
    }
  }

  &.btn-outline {
    background-color: transparent;
    color: ${({ theme }) => theme.colors.white};
    border: 2px solid ${({ theme }) => theme.colors.white};

    &:hover {
      background-color: ${({ theme }) => theme.colors.white};
      color: ${({ theme }) => theme.colors.primary};
    }
  }
`;

const LatestArrivalsSection = styled.section`
  background-color: ${({ theme }) => theme.colors.dark};
  color: ${({ theme }) => theme.colors.white};
  padding: ${({ theme }) => theme.spacing['4xl']} 0;
`;

const SectionContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.md};
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.md};
    text-align: center;
  }
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.fontSizes['4xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.white};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: ${({ theme }) => theme.fontSizes['3xl']};
  }
`;

const ViewAllLink = styled(Link)`
  color: ${({ theme }) => theme.colors.secondary};
  text-decoration: none;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.secondaryLight};
  }
`;

const CarsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${({ theme }) => theme.spacing.xl};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
`;

const CarCard = styled(motion.div)`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary} 0%, ${({ theme }) => theme.colors.primaryDark} 100%);
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.lg};
  transition: all ${({ theme }) => theme.transitions.normal};

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${({ theme }) => theme.shadows['2xl']};
  }
`;

const CarImage = styled.div`
  height: 200px;
  background: linear-gradient(45deg, ${({ theme }) => theme.colors.primaryLight} 0%, ${({ theme }) => theme.colors.primary} 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.white};
  font-size: ${({ theme }) => theme.fontSizes['2xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  position: relative;
  overflow: hidden;
`;

const CarImageImg = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const CarContent = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
`;

const CarTitle = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.white};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const CarPrice = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.secondary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const CarDetails = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const CarMileage = styled.span`
  color: ${({ theme }) => theme.colors.gray};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const CarBodyType = styled.span`
  color: ${({ theme }) => theme.colors.gray};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const AvailabilityTag = styled.span<{ status: string }>`
  display: inline-block;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  background-color: ${({ status, theme }) => 
    status === 'Available' ? theme.colors.primary : theme.colors.secondary
  };
  color: ${({ theme }) => theme.colors.white};
`;

const FeaturesSection = styled.section`
  background-color: ${({ theme }) => theme.colors.lightGray};
  padding: ${({ theme }) => theme.spacing['4xl']} 0;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${({ theme }) => theme.spacing.xl};
  margin-top: ${({ theme }) => theme.spacing['2xl']};
`;

const FeatureCard = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xl};
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  box-shadow: ${({ theme }) => theme.shadows.md};
  transition: all ${({ theme }) => theme.transitions.normal};

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${({ theme }) => theme.shadows.lg};
  }
`;

const FeatureIcon = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary} 0%, ${({ theme }) => theme.colors.secondary} 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto ${({ theme }) => theme.spacing.lg};
  color: ${({ theme }) => theme.colors.white};
  font-size: ${({ theme }) => theme.fontSizes['2xl']};
`;

const FeatureTitle = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.dark};
`;

const FeatureDescription = styled.p`
  color: ${({ theme }) => theme.colors.gray};
  line-height: 1.6;
`;

interface Car {
  _id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  bodyType: string;
  availability: string;
  images: Array<{ url: string; isPrimary: boolean }>;
}

const Home: React.FC = () => {
  const [latestCars, setLatestCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestCars = async () => {
      try {
        const q = query(
          collection(firebaseDb, 'cars'),
          where('isActive', '==', true),
          where('availability', '==', 'Available'),
          orderBy('listedDate', 'desc'),
          fbLimit(8)
        );
        const snap = await getDocs(q);
        const cars = snap.docs.map((d) => ({ _id: d.id, ...(d.data() as any) }));
        setLatestCars(cars);
      } catch (error) {
        console.error('Error fetching latest cars:', error);
        // Fallback mock data for development
        setLatestCars([
          {
            _id: '1',
            make: 'Lexus',
            model: 'RX 350',
            year: 2021,
            price: 42800,
            mileage: 28500,
            bodyType: 'SUV',
            availability: 'Available',
            images: []
          },
          {
            _id: '2',
            make: 'Acura',
            model: 'TLX',
            year: 2020,
            price: 25900,
            mileage: 35000,
            bodyType: 'Sedan',
            availability: 'Available',
            images: []
          },
          {
            _id: '3',
            make: 'BMW',
            model: 'X5',
            year: 2019,
            price: 38950,
            mileage: 42000,
            bodyType: 'SUV',
            availability: 'Reserved',
            images: []
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestCars();
  }, []);

  return (
    <HomeContainer>
      <HeroSection>
        <HeroContent>
          <HeroTitle
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            Elysian Brand Autos
          </HeroTitle>
          <HeroSubtitle
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Imported Excellence from Canada — Curated selection, transparent inspections, secure checkout.
          </HeroSubtitle>
          <HeroButtons
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <HeroButton to="/catalog" className="btn-primary">
              Explore Inventory
              <FiArrowRight />
            </HeroButton>
            <HeroButton to="/request-car" className="btn-outline">
              Request a Car
            </HeroButton>
          </HeroButtons>
        </HeroContent>
      </HeroSection>

      <LatestArrivalsSection>
        <SectionContent>
          <SectionHeader>
            <SectionTitle>Latest Arrivals from Canada</SectionTitle>
            <ViewAllLink to="/catalog">
              View all
              <FiArrowRight />
            </ViewAllLink>
          </SectionHeader>
          
          <CarsGrid>
            {loading ? (
              // Loading skeleton
              Array.from({ length: 3 }).map((_, index) => (
                <CarCard key={index}>
                  <CarImage>Loading...</CarImage>
                  <CarContent>
                    <CarTitle>Loading...</CarTitle>
                    <CarPrice>$0</CarPrice>
                    <CarDetails>
                      <CarMileage>Loading...</CarMileage>
                      <CarBodyType>Loading...</CarBodyType>
                    </CarDetails>
                    <AvailabilityTag status="Available">Loading...</AvailabilityTag>
                  </CarContent>
                </CarCard>
              ))
            ) : (
              latestCars.map((car, index) => (
                <CarCard
                  key={car._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <CarImage>
                    {Array.isArray(car.images) && car.images.length > 0 ? (
                      <CarImageImg
                        src={(car.images.find((img: any) => img.isPrimary)?.url || car.images[0]?.url) as string}
                        alt={`${car.year} ${car.make} ${car.model}`}
                        loading="lazy"
                      />
                    ) : (
                      car.make.charAt(0)
                    )}
                  </CarImage>
                  <CarContent>
                    <CarTitle>{car.year} {car.make} {car.model}</CarTitle>
                    <CarPrice>USD ${car.price.toLocaleString()}</CarPrice>
                    <CarDetails>
                      <CarMileage>Mileage: {car.mileage.toLocaleString()}</CarMileage>
                      <CarBodyType>Body: {car.bodyType}</CarBodyType>
                    </CarDetails>
                    <AvailabilityTag status={car.availability}>
                      {car.availability}
                    </AvailabilityTag>
                  </CarContent>
                </CarCard>
              ))
            )}
          </CarsGrid>
        </SectionContent>
      </LatestArrivalsSection>

      <FeaturesSection>
        <SectionContent>
          <SectionTitle style={{ textAlign: 'center', color: '#1F2937' }}>
            Why Choose Elysian Brand Autos?
          </SectionTitle>
          <FeaturesGrid>
            <FeatureCard>
              <FeatureIcon>
                <FiShield />
              </FeatureIcon>
              <FeatureTitle>Secure Transactions</FeatureTitle>
              <FeatureDescription>
                Your payments are protected with our secure escrow system and multiple payment options.
              </FeatureDescription>
            </FeatureCard>
            <FeatureCard>
              <FeatureIcon>
                <FiCalendar />
              </FeatureIcon>
              <FeatureTitle>Flexible Inspections</FeatureTitle>
              <FeatureDescription>
                Schedule physical or virtual inspections at your convenience with our expert team.
              </FeatureDescription>
            </FeatureCard>
            <FeatureCard>
              <FeatureIcon>
                <FiMapPin />
              </FeatureIcon>
              <FeatureTitle>Direct from Canada</FeatureTitle>
              <FeatureDescription>
                Fresh imports from Canada with full documentation and transparent vehicle history.
              </FeatureDescription>
            </FeatureCard>
            <FeatureCard>
              <FeatureIcon>
                <FiStar />
              </FeatureIcon>
              <FeatureTitle>Customer Reviews</FeatureTitle>
              <FeatureDescription>
                Read genuine reviews from satisfied customers and rate your own experience.
              </FeatureDescription>
            </FeatureCard>
          </FeaturesGrid>
        </SectionContent>
      </FeaturesSection>
    </HomeContainer>
  );
};

export default Home;
