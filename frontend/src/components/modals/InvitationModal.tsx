import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setPendingInvitation } from '../../store/slices/uiSlice';
import { getSocket } from '../../socket/socketClient';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const InvitationModal = () => {
  const dispatch = useAppDispatch();
  const { pendingInvitation } = useAppSelector(s => s.ui);
  const { currentUser } = useAppSelector(s => s.auth);

  if (!pendingInvitation) return null;

  const handleAccept = () => {
    if (!currentUser) return;
    getSocket().emit('acceptInvitation', {
      fromSocketId: pendingInvitation.fromSocketId,
      fromName: pendingInvitation.fromName,
      playerName: currentUser.username,
    });
    dispatch(setPendingInvitation(null));
  };

  const handleDecline = () => {
    getSocket().emit('declineInvitation', {
      toSocketId: pendingInvitation.fromSocketId,
      declinedBy: currentUser?.username ?? 'Unknown',
    });
    dispatch(setPendingInvitation(null));
  };

  return (
    <Modal title="Invitation">
      <p className="auth-modal__desc">
        <strong>{pendingInvitation.fromName}</strong> vous invite à rejoindre une partie !
      </p>
      <div className="modal__actions">
        <Button variant="danger" onClick={handleDecline}>Non</Button>
        <Button variant="success" onClick={handleAccept}>Oui</Button>
      </div>
    </Modal>
  );
};

export default InvitationModal;
