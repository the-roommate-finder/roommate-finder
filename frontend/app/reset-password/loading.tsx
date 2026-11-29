import { ResetPasswordForm } from '@/components/reset-password-form';
import { FormLoading } from '@/components/form-loading';

export default function Loading() {
  return <FormLoading><ResetPasswordForm token={null} pendingNavigation /></FormLoading>;
}
