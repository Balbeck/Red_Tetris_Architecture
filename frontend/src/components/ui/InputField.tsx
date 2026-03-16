import { useState } from 'react';
import type { InputHTMLAttributes } from 'react';
import ValidationBadge from './ValidationBadge';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | null;
  isValid?: boolean | null;
  isLoading?: boolean;
  showToggle?: boolean;
}

const InputField = ({ label, error, isValid, isLoading, showToggle, type, className = '', ...rest }: InputFieldProps) => {
  const [showPass, setShowPass] = useState(false);
  const inputType = showToggle && type === 'password' ? (showPass ? 'text' : 'password') : type;

  return (
    <div className={`input-field ${className}`}>
      {label && <label className="input-field__label">{label}</label>}
      <div className="input-field__wrapper">
        <input className={`input-field__input ${error ? 'input-field__input--error' : ''}`} type={inputType} {...rest} />
        {(isValid !== undefined) && <ValidationBadge isValid={isValid ?? null} isLoading={isLoading} />}
        {showToggle && type === 'password' && (
          <button type="button" className="input-field__toggle" onClick={() => setShowPass(s => !s)}>
            {showPass ? '🙈' : '👁'}
          </button>
        )}
      </div>
      {error && <span className="input-field__error">{error}</span>}
    </div>
  );
};

export default InputField;
