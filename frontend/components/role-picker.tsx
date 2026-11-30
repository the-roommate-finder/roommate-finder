import { House, Users } from 'lucide-react';
import { AuthShell } from './auth-shell';
export function RolePicker() {
  return <AuthShell variant="role" title="What brings you here?" subtitle="Select your role to access the features that matter most to you.">
    <form className="role-form" action="/signup" method="get">
      <fieldset className="role-options"><legend className="sr-only">Choose your role</legend>
      {[
        ['seeker', 'Find a Room or Roommate', 'Discover compatible roommates and shared housing opportunities'],
        ['lister', 'List a Property', 'Advertise available rooms and connect with potential tenants'],
      ].map(([value, title, description]) => <label key={value} className="role-option">
        <input type="radio" name="role" value={value} defaultChecked={value === 'seeker'} className="sr-only" />
        <span className="role-icon-slot" aria-hidden="true">
          {value === 'seeker' ? <Users size={20} /> : <House size={20} />}
        </span>
        <span className="role-copy"><strong>{title}</strong><span>{description}</span></span>
      </label>)}
      </fieldset><button className="primary-button" type="submit">Continue</button>
    </form>
  </AuthShell>;
}
