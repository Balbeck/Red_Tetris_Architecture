import type { PasswordStrength } from '../../types';

interface PasswordStrengthIndicatorProps {
  strength: PasswordStrength;
  password: string;
}

const PasswordStrengthIndicator = ({ strength, password }: PasswordStrengthIndicatorProps) => {
  if (!password) return null;
  const levels = { weak: 1, medium: 2, strong: 3 };
  const level = levels[strength];

  return (
    <div className="password-strength">
      <div className="password-strength__bars">
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className={`password-strength__bar password-strength__bar--${i <= level ? strength : 'empty'}`}
          />
        ))}
      </div>
      <span className={`password-strength__label password-strength__label--${strength}`}>
        {strength.charAt(0).toUpperCase() + strength.slice(1)}
      </span>
    </div>
  );
};

export default PasswordStrengthIndicator;
