import { useNavigate } from 'react-router-dom';

const Logo = () => {
  const navigate = useNavigate();
  return (
    <div className="logo" onClick={() => navigate('/')} role="button" tabIndex={0}>
      <span className="logo__icon">🎮</span>
      <span className="logo__wordmark">
        <span className="logo__red">RED</span>
        <span className="logo__tetris"> TETRIS</span>
      </span>
    </div>
  );
};

export default Logo;
