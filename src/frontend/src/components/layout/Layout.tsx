import { Outlet } from '@tanstack/react-router';
import HeaderNav from './HeaderNav';
import ProfileSetupDialog from '../auth/ProfileSetupDialog';

export default function Layout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderNav />
      <ProfileSetupDialog />
      <Outlet />
    </div>
  );
}
