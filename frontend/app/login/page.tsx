import { AuthForm } from '@/components/auth-form';

export default async function Login({ searchParams }: { searchParams: Promise<{ google?: string; apple?: string }> }) {
  const { google, apple } = await searchParams;
  const provider = apple ? 'Apple' : 'Google';
  const result = apple || google;
  const messages: Record<string, string> = {
    cancelled: `${provider} sign-in was cancelled. You can try again.`,
    failed: `${provider} sign-in could not be completed. Please try again or sign in with email.`,
  };
  return <AuthForm mode="login" initialError={result && Object.hasOwn(messages, result) ? messages[result] : ''} />;
}
