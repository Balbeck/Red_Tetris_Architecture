interface ValidationBadgeProps {
  isValid: boolean | null;
  isLoading?: boolean;
}

const ValidationBadge = ({ isValid, isLoading }: ValidationBadgeProps) => {
  if (isLoading) return <span className="badge badge--loading">⏳</span>;
  if (isValid === null) return null;
  return <span className={`badge badge--${isValid ? 'valid' : 'invalid'}`}>{isValid ? '✅' : '❌'}</span>;
};

export default ValidationBadge;
