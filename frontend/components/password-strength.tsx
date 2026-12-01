const characterGroups = [
  new RegExp('\\p{L}', 'u'),
  new RegExp('\\p{N}', 'u'),
  new RegExp('[\\p{P}\\p{S}]', 'u'),
];

export const passwordLengthHint = 'Use at least 6 characters.';

export function meetsPasswordMinimum(password: string) {
  // Count Unicode code points, as the backend does.
  return Array.from(password).length >= 6;
}

export function PasswordStrength({ password }: { password: string }) {
  const groups = characterGroups.filter(group => group.test(password)).length;
  const score = password ? Math.max(1, groups) : 0;
  const strength = ['Not entered', 'Weak', 'Fair', 'Strong'][score];

  return <div id="password-strength" className="password-strength" data-score={score}>
    <p className="password-strength-label" role="status">{password ? `Password strength: ${strength}` : 'Password strength'}</p>
    <div className="password-strength-meter" role="meter" aria-label="Estimated password strength" aria-valuemin={0} aria-valuemax={3} aria-valuenow={score} aria-valuetext={strength}>
      {[1, 2, 3].map(segment => <span key={segment} data-filled={segment <= score} />)}
    </div>
    <p>{passwordLengthHint}</p>
  </div>;
}
