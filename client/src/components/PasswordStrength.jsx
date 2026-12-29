import { useWatch } from 'react-hook-form';

const LEVELS = [
  { label: 'Weak', color: '#c2410c' },
  { label: 'Weak', color: '#c2410c' },
  { label: 'Fair', color: '#a16207' },
  { label: 'Good', color: '#0f6b5c' },
  { label: 'Strong', color: '#15803d' },
];

export default function PasswordStrength({ control }) {
  const password = useWatch({ control, name: 'password' }) || '';
  if (!password) return null;

  const score = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const { label, color } = LEVELS[score];

  return (
    <div className="-mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className="h-1.5 flex-1 rounded-full transition-colors duration-300"
            style={{ backgroundColor: step <= score ? color : '#dbe5e2' }}
          />
        ))}
      </div>
      <p className="mt-1 text-xs font-semibold" style={{ color }}>
        Password strength: {label}
      </p>
    </div>
  );
}