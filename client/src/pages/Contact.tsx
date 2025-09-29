import React from 'react';
import styled from 'styled-components';

const ContactContainer = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.lightGray};
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const ContactContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.md};
  text-align: center;
`;

const ContactTitle = styled.h1`
  font-size: ${({ theme }) => theme.fontSizes['4xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const ContactSubtitle = styled.p`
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

const Contact: React.FC = () => {
  return (
    <ContactContainer>
      <ContactContent>
        <ContactTitle>Contact Us</ContactTitle>
        <ContactSubtitle>
          Get in touch with our team
        </ContactSubtitle>
        <ComingSoonCard>
          <h2>Contact Information</h2>
          <p>Email: info@elysianautos.com</p>
          <p>Phone: +234 800 ELYSIAN</p>
          <p>Location: Lagos, Nigeria</p>
        </ComingSoonCard>
      </ContactContent>
    </ContactContainer>
  );
};

export default Contact;
