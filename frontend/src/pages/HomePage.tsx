import { useAppSelector } from '../store/hooks';
import { useSocket } from '../hooks/useSocket';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import OnlineStats from '../components/home/OnlineStats';
import OnlineUsersList from '../components/home/OnlineUsersList';
import RoomList from '../components/home/RoomList';
import InvitationModal from '../components/modals/InvitationModal';
import LobbyModal from '../components/modals/LobbyModal';

const HomePage = () => {
  const { currentUser } = useAppSelector(s => s.auth);

  useSocket(currentUser?.username ?? null);

  return (
    <div className="home-page">
      <InvitationModal />
      <LobbyModal />
      <Header />
      <main className="home-page__main">
        <OnlineStats />
        <OnlineUsersList />
        <RoomList />
      </main>
      <Footer />
    </div>
  );
};

export default HomePage;
