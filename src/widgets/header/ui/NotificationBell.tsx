import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import UnreadBadge from '@/widgets/header/ui/UnreadBadge';

/** 헤더 종 + 안 읽은 알림 배지 */
const NotificationBell = () => (
  <Link to="/notification" aria-label="알림" className="relative text-ink">
    <Bell size={22} />
    <UnreadBadge className="absolute -top-2 -right-2.5" />
  </Link>
);

export default NotificationBell;
