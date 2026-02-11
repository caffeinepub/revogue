import { useInternetIdentity } from './useInternetIdentity';
import { useGetCallerUserRole, useGetAllSellers } from './useQueries';

export function useUserRole() {
  const { identity } = useInternetIdentity();
  const { data: role, isLoading: roleLoading } = useGetCallerUserRole();
  const { data: sellers = [], isLoading: sellersLoading } = useGetAllSellers();

  const isAuthenticated = !!identity;
  const isLoading = roleLoading || sellersLoading;

  // Check if user is admin
  const isAdmin = role === 'admin';

  // Check if user is seller (either has seller role or is in sellers list)
  const isSeller =
    isAuthenticated &&
    (role === 'user' || sellers.some((seller) => seller.principal.toString() === identity?.getPrincipal().toString()));

  return {
    role,
    isAdmin,
    isSeller,
    isLoading,
    isAuthenticated,
  };
}
