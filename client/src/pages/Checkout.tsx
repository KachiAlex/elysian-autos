import React from 'react';
import styled from 'styled-components';

const CheckoutContainer = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.lightGray};
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const CheckoutContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.md};
  text-align: center;
`;

const CheckoutTitle = styled.h1`
  font-size: ${({ theme }) => theme.fontSizes['4xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const CheckoutSubtitle = styled.p`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  color: ${({ theme }) => theme.colors.gray};
  margin-bottom: ${({ theme }) => theme.spacing['2xl']};
`;

const ComingSoonCard = styled.div`
  background-color: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  padding: ${({ theme }) => theme.spacing['4xl']};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  max-width: 600px;
  margin: 0 auto;
`;

const Checkout: React.FC = () => {
  return (
    <CheckoutContainer>
      <CheckoutContent>
        <CheckoutTitle>Checkout</CheckoutTitle>
        <CheckoutSubtitle>
          Secure payment processing coming soon
        </CheckoutSubtitle>
        <ComingSoonCard>
          <h2>Coming Soon</h2>
          <p>We're working on implementing secure payment processing with multiple payment options including Paystack, Flutterwave, and Stripe integration.</p>
        </ComingSoonCard>
      </CheckoutContent>
    </CheckoutContainer>
  );
};

export default Checkout;
