import type { Metadata } from 'next';
import { ProfileView } from '@/features/users/components/profile-view';

export const metadata: Metadata = {
  title: 'Profile Settings',
  description: 'Manage your Bechedaw.com profile details.',
};

export default function UserProfilePage() {
  return <ProfileView />;
}

export const dynamic = 'force-dynamic';
