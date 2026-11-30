import { House, Users } from 'lucide-react';
import { AuthTransitionLink } from './auth-transition-link';
import { AuthShell } from './auth-shell';
export function RolePicker() {
  return <AuthShell variant="role" title="What brings you here?" subtitle="Choose how you'd like to use Roommate Finder.">
    <form className="role-form" action="/signup" method="get">
      <fieldset className="role-options"><legend className="sr-only">Choose your role</legend>
      {[
        ['seeker', 'Find a Room or Roommate', 'Discover available rooms and connect with compatible roommates.'],
        ['lister', 'List a Property', 'List your available space and connect with potential tenants.'],
      ].map(([value, title, description]) => <label key={value} className="role-option">
        <input type="radio" name="role" value={value} defaultChecked={value === 'seeker'} className="sr-only" />
        <span className="role-icon-slot" aria-hidden="true">
          {value === 'seeker' ? <Users size={20} /> : <House size={20} />}
        </span>
        <span className="role-copy"><strong>{title}</strong><span>{description}</span></span>
      </label>)}
      </fieldset><button className="primary-button" type="submit">Continue</button>
      <p className="switch-auth">Already have an account? <AuthTransitionLink href="/login">Login</AuthTransitionLink></p>
    </form>
  </AuthShell>;
}
