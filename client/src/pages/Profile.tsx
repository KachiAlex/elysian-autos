import React from 'react';
import styled from 'styled-components';

const ProfileContainer = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.lightGray};
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const ProfileContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.md};
  text-align: center;
`;

const ProfileTitle = styled.h1`
  font-size: ${({ theme }) => theme.fontSizes['4xl']};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const ProfileSubtitle = styled.p`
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

const Profile: React.FC = () => {
  return (
    <ProfileContainer>
      <ProfileContent>
        <ProfileTitle>User Profile</ProfileTitle>
        <ProfileSubtitle>
          Manage your account and preferences
        </ProfileSubtitle>
        <ComingSoonCard>
          <h2>Profile Management</h2>
          <p>User profile management features coming soon. You'll be able to update your information, view saved cars, and manage your account settings.</p>
        </ComingSoonCard>
      </ProfileContent>
    </ProfileContainer>
  );
};

export default Profile;
