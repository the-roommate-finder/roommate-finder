import { EmailVerificationForm } from '@/components/email-verification-form';
import { FormLoading } from '@/components/form-loading';

export default function Loading() {
  return <FormLoading><EmailVerificationForm email="" /></FormLoading>;
}
