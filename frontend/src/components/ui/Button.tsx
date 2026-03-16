import type { ReactNode, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success';
  isLoading?: boolean;
  children: ReactNode;
}

const Button = ({ variant = 'primary', isLoading, children, disabled, className = '', ...rest }: ButtonProps) => (
  <button
    className={`btn btn--${variant} ${isLoading ? 'btn--loading' : ''} ${className}`}
    disabled={disabled || isLoading}
    {...rest}
  >
    {isLoading ? <span className="btn__spinner" /> : children}
  </button>
);

export default Button;
