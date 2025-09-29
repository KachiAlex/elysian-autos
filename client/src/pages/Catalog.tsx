import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { collection, query, where, orderBy, limit as fbLimit, getDocs } from 'firebase/firestore';
import { firebaseDb } from '../lib/firebase';
import { FiSearch, FiFilter, FiHeart, FiEye, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const CatalogContainer = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.lightGray};
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const CatalogContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.md};
`;

const PageHeader = styled.div`
  text-align: center;
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
`;

const PageTitle = styled.h1`
  font-size: ${({ theme }) => theme.fontSizes['4xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const PageSubtitle = styled.p`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  color: ${({ theme }) => theme.colors.gray};
  max-width: 600px;
  margin: 0 auto;
`;

const SearchAndFilter = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
  flex-wrap: wrap;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    flex-direction: column;
  }
`;

const SearchBox = styled.div`
  flex: 1;
  position: relative;
  min-width: 300px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  padding-left: ${({ theme }) => theme.spacing['2xl']};
  border: 2px solid ${({ theme }) => theme.colors.gray};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  font-size: ${({ theme }) => theme.fontSizes.base};
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const SearchIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  left: ${({ theme }) => theme.spacing.md};
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.gray};
  font-size: ${({ theme }) => theme.fontSizes.lg};
`;

const FilterButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  background-color: ${({ theme }) => theme.colors.white};
  border: 2px solid ${({ theme }) => theme.colors.gray};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  color: ${({ theme }) => theme.colors.dark};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const FilterPanel = styled.div<{ isOpen: boolean }>`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.xl};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
  box-shadow: ${({ theme }) => theme.shadows.md};
  display: ${({ isOpen }) => isOpen ? 'block' : 'none'};
`;

const FilterGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
`;

const FilterGroup = styled.div`
  h4 {
    font-size: ${({ theme }) => theme.fontSizes.lg};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.dark};
    margin-bottom: ${({ theme }) => theme.spacing.sm};
  }
`;

const FilterSelect = styled.select`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.dark};
  font-size: ${({ theme }) => theme.fontSizes.base};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const FilterInput = styled.input`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.fontSizes.base};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const CarsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: ${({ theme }) => theme.spacing.xl};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
`;

const CarCard = styled(motion.div)`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.md};
  transition: all ${({ theme }) => theme.transitions.normal};

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${({ theme }) => theme.shadows.lg};
  }
`;

const CarImage = styled.div`
  height: 250px;
  background: linear-gradient(45deg, ${({ theme }) => theme.colors.primaryLight} 0%, ${({ theme }) => theme.colors.primary} 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.white};
  font-size: ${({ theme }) => theme.fontSizes['3xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  position: relative;
`;

const CarActions = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.spacing.md};
  right: ${({ theme }) => theme.spacing.md};
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ActionButton = styled.button`
  width: 40px;
  height: 40px;
  background-color: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.dark};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: ${({ theme }) => theme.colors.white};
    transform: scale(1.1);
  }
`;

const CarContent = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
`;

const CarTitle = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const CarPrice = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const CarDetails = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const CarDetail = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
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
    status === 'Available' ? theme.colors.success : 
    status === 'Reserved' ? theme.colors.warning : theme.colors.error
  };
  color: ${({ theme }) => theme.colors.white};
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  margin-top: ${({ theme }) => theme.spacing['2xl']};
`;

const PaginationButton = styled.button<{ disabled?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.white};
  border: 2px solid ${({ theme }) => theme.colors.gray};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  color: ${({ theme }) => theme.colors.dark};
  cursor: ${({ disabled }) => disabled ? 'not-allowed' : 'pointer'};
  opacity: ${({ disabled }) => disabled ? 0.5 : 1};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const PaginationInfo = styled.span`
  color: ${({ theme }) => theme.colors.gray};
  font-size: ${({ theme }) => theme.fontSizes.sm};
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

const Catalog: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    make: '',
    model: '',
    year: '',
    bodyType: '',
    minPrice: '',
    maxPrice: '',
    maxMileage: '',
    condition: '',
    availability: 'Available'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchCars();
  }, [currentPage, searchTerm, filters]);

  const fetchCars = async () => {
    try {
      setLoading(true);
      // Build Firestore query based on selected filters
      let q = query(collection(firebaseDb, 'cars'), where('isActive', '==', true));

      if (filters.make) q = query(q, where('make', '==', filters.make));
      if (filters.model) q = query(q, where('model', '==', filters.model));
      if (filters.year) q = query(q, where('year', '==', Number(filters.year)));
      if (filters.bodyType) q = query(q, where('bodyType', '==', filters.bodyType));
      if (filters.condition) q = query(q, where('condition', '==', filters.condition));
      if (filters.availability) q = query(q, where('availability', '==', filters.availability));

      // Sorting and limiting (simple client-side pagination for Spark plan)
      q = query(q, orderBy('listedDate', 'desc'), fbLimit(50));

      const snap = await getDocs(q);
      let items = snap.docs.map((d) => ({ _id: d.id, ...(d.data() as any) }));

      // Optional text search (client-side contains)
      if (searchTerm) {
        const s = searchTerm.toLowerCase();
        items = items.filter((c: any) =>
          `${c.make} ${c.model}`.toLowerCase().includes(s) ||
          (c.description || '').toLowerCase().includes(s)
        );
      }

      // Very simple client-side pagination
      const pageSize = 12;
      const start = (currentPage - 1) * pageSize;
      const pageItems = items.slice(start, start + pageSize);

      setCars(pageItems as any);
      setTotalPages(Math.max(1, Math.ceil(items.length / pageSize)));
    } catch (error) {
      console.error('Error fetching cars:', error);
      // Mock data for development
      setCars([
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
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchCars();
  };

  return (
    <CatalogContainer>
      <CatalogContent>
        <PageHeader>
          <PageTitle>Car Catalog</PageTitle>
          <PageSubtitle>
            Browse our extensive collection of premium vehicles imported from Canada
          </PageSubtitle>
        </PageHeader>

        <SearchAndFilter>
          <SearchBox>
            <SearchIcon>
              <FiSearch />
            </SearchIcon>
            <form onSubmit={handleSearch}>
              <SearchInput
                type="text"
                placeholder="Search by make, model, or features..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>
          </SearchBox>
          <FilterButton onClick={() => setShowFilters(!showFilters)}>
            <FiFilter />
            Filters
          </FilterButton>
        </SearchAndFilter>

        <FilterPanel isOpen={showFilters}>
          <FilterGrid>
            <FilterGroup>
              <h4>Make</h4>
              <FilterSelect
                value={filters.make}
                onChange={(e) => handleFilterChange('make', e.target.value)}
              >
                <option value="">All Makes</option>
                <option value="Lexus">Lexus</option>
                <option value="Acura">Acura</option>
                <option value="BMW">BMW</option>
                <option value="Mercedes">Mercedes</option>
                <option value="Audi">Audi</option>
              </FilterSelect>
            </FilterGroup>

            <FilterGroup>
              <h4>Body Type</h4>
              <FilterSelect
                value={filters.bodyType}
                onChange={(e) => handleFilterChange('bodyType', e.target.value)}
              >
                <option value="">All Types</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Hatchback">Hatchback</option>
                <option value="Coupe">Coupe</option>
              </FilterSelect>
            </FilterGroup>

            <FilterGroup>
              <h4>Min Price</h4>
              <FilterInput
                type="number"
                placeholder="Min Price"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              />
            </FilterGroup>

            <FilterGroup>
              <h4>Max Price</h4>
              <FilterInput
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              />
            </FilterGroup>

            <FilterGroup>
              <h4>Max Mileage</h4>
              <FilterInput
                type="number"
                placeholder="Max Mileage"
                value={filters.maxMileage}
                onChange={(e) => handleFilterChange('maxMileage', e.target.value)}
              />
            </FilterGroup>

            <FilterGroup>
              <h4>Availability</h4>
              <FilterSelect
                value={filters.availability}
                onChange={(e) => handleFilterChange('availability', e.target.value)}
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Sold">Sold</option>
              </FilterSelect>
            </FilterGroup>
          </FilterGrid>
        </FilterPanel>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            Loading cars...
          </div>
        ) : (
          <>
            <CarsGrid>
              {cars.map((car, index) => (
                <CarCard
                  key={car._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <CarImage>
                    {car.make.charAt(0)}
                    <CarActions>
                      <ActionButton title="Add to Favorites">
                        <FiHeart />
                      </ActionButton>
                      <ActionButton title="Quick View">
                        <FiEye />
                      </ActionButton>
                    </CarActions>
                  </CarImage>
                  <CarContent>
                    <CarTitle>{car.year} {car.make} {car.model}</CarTitle>
                    <CarPrice>USD ${car.price.toLocaleString()}</CarPrice>
                    <CarDetails>
                      <CarDetail>Mileage: {car.mileage.toLocaleString()}</CarDetail>
                      <CarDetail>Body: {car.bodyType}</CarDetail>
                    </CarDetails>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <AvailabilityTag status={car.availability}>
                        {car.availability}
                      </AvailabilityTag>
                      <Link to={`/car/${car._id}`} className="btn btn-primary btn-sm">
                        View Details
                      </Link>
                    </div>
                  </CarContent>
                </CarCard>
              ))}
            </CarsGrid>

            <Pagination>
              <PaginationButton
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <FiChevronLeft />
                Previous
              </PaginationButton>
              
              <PaginationInfo>
                Page {currentPage} of {totalPages}
              </PaginationInfo>
              
              <PaginationButton
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next
                <FiChevronRight />
              </PaginationButton>
            </Pagination>
          </>
        )}
      </CatalogContent>
    </CatalogContainer>
  );
};

export default Catalog;
