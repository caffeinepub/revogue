import { ReactNode } from 'react';
import { useUserRole } from '@/hooks/useUserRole';
import AccessDeniedScreen from './AccessDeniedScreen';

interface RequireSellerProps {
  children: ReactNode;
}

export default function RequireSeller({ children }: RequireSellerProps) {
  const { isSeller, isAdmin, isLoading } = useUserRole();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isSeller && !isAdmin) {
    return <AccessDeniedScreen requiredRole="seller" />;
  }

  return <>{children}</>;
}
