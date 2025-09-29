import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FiSend, FiCalendar, FiDollarSign, FiTruck } from 'react-icons/fi';

const RequestCarContainer = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.lightGray};
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const RequestCarContent = styled.div`
  max-width: 800px;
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

const RequestForm = styled.form`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  padding: ${({ theme }) => theme.spacing['2xl']};
  box-shadow: ${({ theme }) => theme.shadows.lg};
`;

const FormSection = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.xl};

  h3 {
    font-size: ${({ theme }) => theme.fontSizes.xl};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.dark};
    margin-bottom: ${({ theme }) => theme.spacing.lg};
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.spacing.sm};
  }
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};

  label {
    font-weight: ${({ theme }) => theme.fontWeights.medium};
    color: ${({ theme }) => theme.colors.dark};
  }

  input, select, textarea {
    padding: ${({ theme }) => theme.spacing.md};
    border: 2px solid ${({ theme }) => theme.colors.gray};
    border-radius: ${({ theme }) => theme.borderRadius.md};
    font-size: ${({ theme }) => theme.fontSizes.base};
    transition: border-color ${({ theme }) => theme.transitions.fast};

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.colors.primary};
    }
  }

  textarea {
    min-height: 100px;
    resize: vertical;
  }
`;

const BudgetRange = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.md};
`;

const SubmitButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.lg};
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary} 0%, ${({ theme }) => theme.colors.secondary} 100%);
  color: ${({ theme }) => theme.colors.white};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.normal};

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${({ theme }) => theme.shadows.xl};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const RequestCar: React.FC = () => {
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: '',
    trim: '',
    bodyType: '',
    minPrice: '',
    maxPrice: '',
    maxMileage: '',
    condition: '',
    urgency: 'Flexible',
    description: '',
    specialRequirements: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Submit request logic here
      console.log('Submitting request:', formData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      alert('Your car request has been submitted successfully! We will contact you soon.');
      setFormData({
        make: '',
        model: '',
        year: '',
        trim: '',
        bodyType: '',
        minPrice: '',
        maxPrice: '',
        maxMileage: '',
        condition: '',
        urgency: 'Flexible',
        description: '',
        specialRequirements: ''
      });
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RequestCarContainer>
      <RequestCarContent>
        <PageHeader>
          <PageTitle>Request a Car</PageTitle>
          <PageSubtitle>
            Can't find what you're looking for? Tell us your dream car and we'll help you find it.
          </PageSubtitle>
        </PageHeader>

        <RequestForm onSubmit={handleSubmit}>
          <FormSection>
            <h3>
              <FiTruck />
              Car Specifications
            </h3>
            <FormGrid>
              <FormGroup>
                <label htmlFor="make">Make *</label>
                <input
                  type="text"
                  id="make"
                  name="make"
                  value={formData.make}
                  onChange={handleChange}
                  placeholder="e.g., Toyota, Honda, BMW"
                  required
                />
              </FormGroup>

              <FormGroup>
                <label htmlFor="model">Model *</label>
                <input
                  type="text"
                  id="model"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  placeholder="e.g., Camry, Accord, X5"
                  required
                />
              </FormGroup>

              <FormGroup>
                <label htmlFor="year">Year *</label>
                <input
                  type="number"
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  placeholder="e.g., 2020"
                  min="1990"
                  max={new Date().getFullYear() + 1}
                  required
                />
              </FormGroup>

              <FormGroup>
                <label htmlFor="trim">Trim (Optional)</label>
                <input
                  type="text"
                  id="trim"
                  name="trim"
                  value={formData.trim}
                  onChange={handleChange}
                  placeholder="e.g., Sport, Luxury, Base"
                />
              </FormGroup>

              <FormGroup>
                <label htmlFor="bodyType">Body Type</label>
                <select
                  id="bodyType"
                  name="bodyType"
                  value={formData.bodyType}
                  onChange={handleChange}
                >
                  <option value="">Select Body Type</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Hatchback">Hatchback</option>
                  <option value="Coupe">Coupe</option>
                  <option value="Convertible">Convertible</option>
                  <option value="Wagon">Wagon</option>
                  <option value="Truck">Truck</option>
                  <option value="Van">Van</option>
                </select>
              </FormGroup>

              <FormGroup>
                <label htmlFor="condition">Condition Preference</label>
                <select
                  id="condition"
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                >
                  <option value="">Any Condition</option>
                  <option value="Excellent">Excellent</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
              </FormGroup>
            </FormGrid>
          </FormSection>

          <FormSection>
            <h3>
              <FiDollarSign />
              Budget & Timeline
            </h3>
            <FormGrid>
              <FormGroup>
                <label htmlFor="minPrice">Minimum Price (USD)</label>
                <input
                  type="number"
                  id="minPrice"
                  name="minPrice"
                  value={formData.minPrice}
                  onChange={handleChange}
                  placeholder="e.g., 15000"
                  min="0"
                />
              </FormGroup>

              <FormGroup>
                <label htmlFor="maxPrice">Maximum Price (USD)</label>
                <input
                  type="number"
                  id="maxPrice"
                  name="maxPrice"
                  value={formData.maxPrice}
                  onChange={handleChange}
                  placeholder="e.g., 50000"
                  min="0"
                />
              </FormGroup>

              <FormGroup>
                <label htmlFor="maxMileage">Maximum Mileage</label>
                <input
                  type="number"
                  id="maxMileage"
                  name="maxMileage"
                  value={formData.maxMileage}
                  onChange={handleChange}
                  placeholder="e.g., 50000"
                  min="0"
                />
              </FormGroup>

              <FormGroup>
                <label htmlFor="urgency">Timeline</label>
                <select
                  id="urgency"
                  name="urgency"
                  value={formData.urgency}
                  onChange={handleChange}
                >
                  <option value="Immediate">Immediate</option>
                  <option value="Within 1 month">Within 1 month</option>
                  <option value="Within 3 months">Within 3 months</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </FormGroup>
            </FormGrid>
          </FormSection>

          <FormSection>
            <h3>
              <FiCalendar />
              Additional Information
            </h3>
            <FormGroup>
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tell us more about what you're looking for..."
              />
            </FormGroup>

            <FormGroup>
              <label htmlFor="specialRequirements">Special Requirements</label>
              <textarea
                id="specialRequirements"
                name="specialRequirements"
                value={formData.specialRequirements}
                onChange={handleChange}
                placeholder="Any specific features, colors, or requirements..."
              />
            </FormGroup>
          </FormSection>

          <SubmitButton type="submit" disabled={loading}>
            <FiSend />
            {loading ? 'Submitting Request...' : 'Submit Request'}
          </SubmitButton>
        </RequestForm>
      </RequestCarContent>
    </RequestCarContainer>
  );
};

export default RequestCar;
