import { AuthForm } from '@/components/auth-form';

export default async function Login({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const { google } = await searchParams;
  const messages: Record<string, string> = {
    cancelled: 'Google sign-in was cancelled. You can try again.',
    failed: 'Google sign-in could not be completed. Please try again or sign in with email.',
    signup: 'Create an account first. Choose your role and enter your date of birth before continuing with Google.',
  };
  return <AuthForm mode="login" initialError={google && Object.hasOwn(messages, google) ? messages[google] : ''} />;
}
