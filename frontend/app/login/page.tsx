import { AuthForm } from '@/components/auth-form';

export default async function Login({ searchParams }: { searchParams: Promise<{ google?: string; apple?: string; facebook?: string }> }) {
  const { google, apple, facebook } = await searchParams;
  const provider = facebook ? 'Facebook' : apple ? 'Apple' : 'Google';
  const result = facebook || apple || google;
  const messages: Record<string, string> = {
    email: 'Facebook did not share an email address. Allow email access or sign up with email.',
    existing: 'This email already has an account. Use your original sign-in method.',
    cancelled: `${provider} sign-in was cancelled. You can try again.`,
    failed: `${provider} sign-in could not be completed. Please try again or sign in with email.`,
  };
  return <AuthForm mode="login" initialError={result && Object.hasOwn(messages, result) ? messages[result] : ''} />;
}
