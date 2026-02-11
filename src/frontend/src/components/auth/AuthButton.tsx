import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useGetCallerUserProfile } from '@/hooks/useQueries';

export default function AuthButton() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const displayText = () => {
    if (loginStatus === 'logging-in') return 'Logging in...';
    if (isAuthenticated && userProfile) {
      return userProfile.displayName || 'Account';
    }
    if (isAuthenticated) return 'Account';
    return 'Log in';
  };

  return (
    <Button
      onClick={handleAuth}
      disabled={disabled}
      variant={isAuthenticated ? 'outline' : 'default'}
      className={
        isAuthenticated
          ? 'border-gold text-gold hover:bg-gold hover:text-black'
          : 'bg-gold hover:bg-white text-black font-semibold'
      }
    >
      {displayText()}
    </Button>
  );
}
