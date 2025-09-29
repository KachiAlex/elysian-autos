import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import axios from 'axios';
import { FiHeart, FiShare2, FiCalendar, FiMapPin, FiShield, FiStar } from 'react-icons/fi';

const CarDetailsContainer = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.lightGray};
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const CarDetailsContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.md};
`;

const Breadcrumb = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  color: ${({ theme }) => theme.colors.gray};
  font-size: ${({ theme }) => theme.fontSizes.sm};

  a {
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const CarMain = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing['2xl']};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
  }
`;

const CarImageSection = styled.div`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.lg};
`;

const MainImage = styled.div`
  height: 400px;
  background: linear-gradient(45deg, ${({ theme }) => theme.colors.primaryLight} 0%, ${({ theme }) => theme.colors.primary} 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.white};
  font-size: ${({ theme }) => theme.fontSizes['4xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  position: relative;
`;

const ImageActions = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.spacing.md};
  right: ${({ theme }) => theme.spacing.md};
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ActionButton = styled.button`
  width: 50px;
  height: 50px;
  background-color: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.dark};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  font-size: ${({ theme }) => theme.fontSizes.lg};

  &:hover {
    background-color: ${({ theme }) => theme.colors.white};
    transform: scale(1.1);
  }
`;

const ThumbnailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md};
`;

const Thumbnail = styled.div`
  height: 80px;
  background: linear-gradient(45deg, ${({ theme }) => theme.colors.primaryLight} 0%, ${({ theme }) => theme.colors.primary} 100%);
  border-radius: ${({ theme }) => theme.borderRadius.md};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    transform: scale(1.05);
  }
`;

const CarInfoSection = styled.div`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  padding: ${({ theme }) => theme.spacing.xl};
  box-shadow: ${({ theme }) => theme.shadows.lg};
`;

const CarTitle = styled.h1`
  font-size: ${({ theme }) => theme.fontSizes['3xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const CarPrice = styled.div`
  font-size: ${({ theme }) => theme.fontSizes['2xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const CarActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.xl};
  flex-wrap: wrap;
`;

const PrimaryButton = styled(Link)`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.lg};
  background-color: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.white};
  text-decoration: none;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-2px);
  }
`;

const SecondaryButton = styled.button`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.lg};
  background-color: transparent;
  color: ${({ theme }) => theme.colors.primary};
  border: 2px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.white};
  }
`;

const CarSpecs = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.xl};
`;

const SpecItem = styled.div`
  display: flex;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.sm} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.lightGray};

  &:last-child {
    border-bottom: none;
  }
`;

const SpecLabel = styled.span`
  color: ${({ theme }) => theme.colors.gray};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`;

const SpecValue = styled.span`
  color: ${({ theme }) => theme.colors.dark};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`;

const FeaturesSection = styled.div`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  padding: ${({ theme }) => theme.spacing.xl};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
  box-shadow: ${({ theme }) => theme.shadows.lg};
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.fontSizes['2xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
`;

const FeatureItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.lightGray};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.dark};
`;

const TrustSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
  margin-top: ${({ theme }) => theme.spacing['2xl']};
`;

const TrustCard = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.lg};
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.md};
`;

const TrustIcon = styled.div`
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary} 0%, ${({ theme }) => theme.colors.secondary} 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.white};
  font-size: ${({ theme }) => theme.fontSizes.lg};
`;

const TrustContent = styled.div`
  h4 {
    font-size: ${({ theme }) => theme.fontSizes.lg};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.dark};
    margin-bottom: ${({ theme }) => theme.spacing.xs};
  }

  p {
    color: ${({ theme }) => theme.colors.gray};
    font-size: ${({ theme }) => theme.fontSizes.sm};
    margin: 0;
  }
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
  color: string;
  transmission: string;
  engine: {
    size: string;
    type: string;
    fuelType: string;
    horsepower: number;
  };
  features: Array<{
    category: string;
    name: string;
    description: string;
  }>;
  images: Array<{ url: string; isPrimary: boolean }>;
  location: {
    city: string;
    province: string;
    country: string;
  };
}

const CarDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const response = await axios.get(`/cars/${id}`);
        setCar(response.data.car);
      } catch (error) {
        console.error('Error fetching car:', error);
        // Mock data for development
        setCar({
          _id: id || '1',
          make: 'Lexus',
          model: 'RX 350',
          year: 2021,
          price: 42800,
          mileage: 28500,
          bodyType: 'SUV',
          availability: 'Available',
          color: 'White',
          transmission: 'Automatic',
          engine: {
            size: '3.5L',
            type: 'V6',
            fuelType: 'Gasoline',
            horsepower: 295
          },
          features: [
            { category: 'Safety', name: 'Lane Departure Warning', description: 'Advanced safety feature' },
            { category: 'Comfort', name: 'Heated Seats', description: 'Front and rear heated seats' },
            { category: 'Technology', name: 'Navigation System', description: 'GPS navigation with real-time traffic' }
          ],
          images: [],
          location: {
            city: 'Toronto',
            province: 'Ontario',
            country: 'Canada'
          }
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCar();
    }
  }, [id]);

  if (loading) {
    return (
      <CarDetailsContainer>
        <CarDetailsContent>
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            Loading car details...
          </div>
        </CarDetailsContent>
      </CarDetailsContainer>
    );
  }

  if (!car) {
    return (
      <CarDetailsContainer>
        <CarDetailsContent>
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <h2>Car not found</h2>
            <Link to="/catalog" className="btn btn-primary">
              Back to Catalog
            </Link>
          </div>
        </CarDetailsContent>
      </CarDetailsContainer>
    );
  }

  return (
    <CarDetailsContainer>
      <CarDetailsContent>
        <Breadcrumb>
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/catalog">Catalog</Link>
          <span>/</span>
          <span>{car.year} {car.make} {car.model}</span>
        </Breadcrumb>

        <CarMain>
          <CarImageSection>
            <MainImage>
              {car.make.charAt(0)}
              <ImageActions>
                <ActionButton title="Add to Favorites">
                  <FiHeart />
                </ActionButton>
                <ActionButton title="Share">
                  <FiShare2 />
                </ActionButton>
              </ImageActions>
            </MainImage>
            <ThumbnailGrid>
              {Array.from({ length: 4 }).map((_, index) => (
                <Thumbnail key={index} />
              ))}
            </ThumbnailGrid>
          </CarImageSection>

          <CarInfoSection>
            <CarTitle>{car.year} {car.make} {car.model}</CarTitle>
            <CarPrice>USD ${car.price.toLocaleString()}</CarPrice>

            <CarActions>
              <PrimaryButton to="/checkout">
                <FiCalendar />
                Schedule Inspection
              </PrimaryButton>
              <SecondaryButton>
                <FiHeart />
                Save to Favorites
              </SecondaryButton>
            </CarActions>

            <CarSpecs>
              <SpecItem>
                <SpecLabel>Mileage</SpecLabel>
                <SpecValue>{car.mileage.toLocaleString()} miles</SpecValue>
              </SpecItem>
              <SpecItem>
                <SpecLabel>Body Type</SpecLabel>
                <SpecValue>{car.bodyType}</SpecValue>
              </SpecItem>
              <SpecItem>
                <SpecLabel>Color</SpecLabel>
                <SpecValue>{car.color}</SpecValue>
              </SpecItem>
              <SpecItem>
                <SpecLabel>Transmission</SpecLabel>
                <SpecValue>{car.transmission}</SpecValue>
              </SpecItem>
              <SpecItem>
                <SpecLabel>Engine</SpecLabel>
                <SpecValue>{car.engine.size} {car.engine.type}</SpecValue>
              </SpecItem>
              <SpecItem>
                <SpecLabel>Horsepower</SpecLabel>
                <SpecValue>{car.engine.horsepower} HP</SpecValue>
              </SpecItem>
              <SpecItem>
                <SpecLabel>Location</SpecLabel>
                <SpecValue>{car.location.city}, {car.location.province}</SpecValue>
              </SpecItem>
              <SpecItem>
                <SpecLabel>Availability</SpecLabel>
                <SpecValue style={{ 
                  color: car.availability === 'Available' ? '#10B981' : '#F59E0B' 
                }}>
                  {car.availability}
                </SpecValue>
              </SpecItem>
            </CarSpecs>
          </CarInfoSection>
        </CarMain>

        <FeaturesSection>
          <SectionTitle>Features & Specifications</SectionTitle>
          <FeaturesGrid>
            {car.features.map((feature, index) => (
              <FeatureItem key={index}>
                <FiStar />
                <div>
                  <strong>{feature.name}</strong>
                  <div style={{ fontSize: '0.8rem', color: '#6B7280' }}>
                    {feature.description}
                  </div>
                </div>
              </FeatureItem>
            ))}
          </FeaturesGrid>
        </FeaturesSection>

        <TrustSection>
          <TrustCard>
            <TrustIcon>
              <FiShield />
            </TrustIcon>
            <TrustContent>
              <h4>Secure Transaction</h4>
              <p>Your payment is protected with our secure escrow system</p>
            </TrustContent>
          </TrustCard>

          <TrustCard>
            <TrustIcon>
              <FiMapPin />
            </TrustIcon>
            <TrustContent>
              <h4>Direct from Canada</h4>
              <p>Fresh imports with full documentation and history</p>
            </TrustContent>
          </TrustCard>

          <TrustCard>
            <TrustIcon>
              <FiCalendar />
            </TrustIcon>
            <TrustContent>
              <h4>Flexible Inspections</h4>
              <p>Schedule physical or virtual inspections at your convenience</p>
            </TrustContent>
          </TrustCard>
        </TrustSection>
      </CarDetailsContent>
    </CarDetailsContainer>
  );
};

export default CarDetails;
