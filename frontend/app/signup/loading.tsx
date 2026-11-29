import { AuthForm } from '@/components/auth-form';
import { FormLoading } from '@/components/form-loading';

export default function Loading() {
  return <FormLoading><AuthForm mode="signup" /></FormLoading>;
}
