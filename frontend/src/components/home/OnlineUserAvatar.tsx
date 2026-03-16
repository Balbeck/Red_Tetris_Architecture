interface OnlineUserAvatarProps {
  username: string;
  avatar?: number;
}

const COLORS = ['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6','#1abc9c','#e67e22'];

const getColor = (name: string) => COLORS[name.charCodeAt(0) % COLORS.length];

const OnlineUserAvatar = ({ username }: OnlineUserAvatarProps) => (
  <div className="online-user-avatar" style={{ backgroundColor: getColor(username) }}>
    {username.charAt(0).toUpperCase()}
  </div>
);

export default OnlineUserAvatar;
