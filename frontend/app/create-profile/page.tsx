import { cookies } from 'next/headers';
import { hasListerLayout } from '@/components/profile-layout';
import { SeekerProfileForm } from '@/components/seeker-profile-form';
import './profile.css';
import './lister-profile.css';

export default async function CreateProfilePage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  return <SeekerProfileForm listerLayout={hasListerLayout((await cookies()).get('rmf_access')?.value)} editing={(await searchParams).edit === '1'} />;
}
