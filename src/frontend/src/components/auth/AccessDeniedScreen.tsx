import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';

interface AccessDeniedScreenProps {
  requiredRole: 'seller' | 'admin';
}

export default function AccessDeniedScreen({ requiredRole }: AccessDeniedScreenProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <ShieldAlert className="w-16 h-16 text-gold mx-auto mb-6" />
        <h1 className="text-3xl font-semibold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          You need {requiredRole} privileges to access this page. Please contact an administrator if you believe this
          is an error.
        </p>
        <Button onClick={() => navigate({ to: '/' })} className="bg-gold hover:bg-white text-black font-semibold">
          Return to Home
        </Button>
      </div>
    </div>
  );
}
