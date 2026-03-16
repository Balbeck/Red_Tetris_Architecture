import Logo from './Logo';
import UserGreeting from './UserGreeting';
import LogoutButton from './LogoutButton';
import NotificationBell from './NotificationBell';

const Header = () => (
  <header className="header">
    <Logo />
    <div className="header__right">
      <UserGreeting />
      <NotificationBell />
      <LogoutButton />
    </div>
  </header>
);

export default Header;
