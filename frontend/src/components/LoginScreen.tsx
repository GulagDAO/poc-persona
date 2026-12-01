import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Wallet, Users } from 'lucide-react';

export default function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();

  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/assets/generated/metallic-background.dim_1920x1080.png)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/90 to-background/95" />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-4xl">
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <img 
              src="/assets/generated/gulag-dao-logo-transparent.dim_200x200.png" 
              alt="Gulag DAO" 
              className="h-24 w-24 mx-auto mb-4"
            />
            <h1 className="text-5xl font-bold text-primary mb-2">Gulag DAO</h1>
            <p className="text-xl text-accent">Persona Creation System</p>
          </div>

          {/* Main Card */}
          <Card className="border-primary/20 bg-card/80 backdrop-blur-md shadow-2xl">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl text-primary">Welcome, Recruit</CardTitle>
              <CardDescription className="text-base">
                Authenticate to begin your journey and create your persona
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Features */}
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 rounded-lg bg-secondary/50">
                  <Shield className="h-8 w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold text-foreground mb-1">Secure Identity</h3>
                  <p className="text-sm text-muted-foreground">Internet Identity authentication</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-secondary/50">
                  <Wallet className="h-8 w-8 text-accent mx-auto mb-2" />
                  <h3 className="font-semibold text-foreground mb-1">Dual Wallets</h3>
                  <p className="text-sm text-muted-foreground">ICP & Payok wallet systems</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-secondary/50">
                  <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                  <h3 className="font-semibold text-foreground mb-1">Persona System</h3>
                  <p className="text-sm text-muted-foreground">Build your DAO identity</p>
                </div>
              </div>

              {/* Login Button */}
              <div className="flex justify-center">
                <Button
                  onClick={login}
                  disabled={isLoggingIn}
                  size="lg"
                  className="px-12 py-6 text-lg font-semibold bg-primary hover:bg-accent transition-all duration-300 shadow-lg hover:shadow-primary/50"
                >
                  {isLoggingIn ? (
                    <>
                      <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      Authenticating...
                    </>
                  ) : (
                    'Authenticate with Internet Identity'
                  )}
                </Button>
              </div>

              <p className="text-center text-sm text-muted-foreground">
                New to Internet Identity?{' '}
                <a 
                  href="https://identity.ic0.app" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:text-accent transition-colors"
                >
                  Create an account
                </a>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
