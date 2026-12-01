import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { LogOut, User } from 'lucide-react';
import { useGetCallerUserProfile } from '../hooks/useQueries';

export default function Header() {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src="/assets/generated/gulag-dao-logo-transparent.dim_200x200.png" 
              alt="Gulag DAO" 
              className="h-12 w-12"
            />
            <div>
              <h1 className="text-2xl font-bold text-primary">Gulag DAO</h1>
              <p className="text-sm text-muted-foreground">Persona Creation System</p>
            </div>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-4">
              {userProfile && (
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-accent" />
                  <span className="text-foreground font-medium">{userProfile.name}</span>
                </div>
              )}
              <Button 
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
