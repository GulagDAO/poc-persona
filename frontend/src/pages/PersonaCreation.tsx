import { useState } from 'react';
import { useGetCallerPersona, useCreatePersona, useConfirmPersona } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Wallet, CheckCircle2, User, Calendar, Award } from 'lucide-react';

export default function PersonaCreation() {
  const [loreName, setLoreName] = useState('');
  const { data: persona, isLoading } = useGetCallerPersona();
  const createPersona = useCreatePersona();
  const confirmPersona = useConfirmPersona();

  const handleCreatePersona = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!loreName.trim()) {
      toast.error('Please enter a lore name');
      return;
    }

    try {
      await createPersona.mutateAsync(loreName.trim());
      toast.success('Persona created successfully!');
      setLoreName('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create persona');
    }
  };

  const handleConfirmPersona = async () => {
    try {
      await confirmPersona.mutateAsync();
      toast.success('Persona confirmed!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to confirm persona');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-muted-foreground">Loading persona data...</p>
        </div>
      </div>
    );
  }

  // Show creation form if no persona exists
  if (!persona) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Hero Banner */}
          <div 
            className="relative rounded-lg overflow-hidden mb-8 h-64 bg-cover bg-center"
            style={{ backgroundImage: 'url(/assets/generated/persona-hero-banner.dim_800x400.png)' }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/95 flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-primary mb-2">Create Your Persona</h1>
                <p className="text-lg text-accent">Begin your journey in the Gulag DAO</p>
              </div>
            </div>
          </div>

          <Card className="border-primary/20 bg-card/80 backdrop-blur-md shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl text-primary">Persona Registration</CardTitle>
              <CardDescription>
                Enter your lore name to create your persona and receive your triple wallet system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreatePersona} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="loreName" className="text-base">Lore Name</Label>
                  <Input
                    id="loreName"
                    type="text"
                    placeholder="Enter your lore name"
                    value={loreName}
                    onChange={(e) => setLoreName(e.target.value)}
                    disabled={createPersona.isPending}
                    className="bg-background/50 text-lg py-6"
                  />
                  <p className="text-sm text-muted-foreground">
                    Choose a unique name that represents your identity in the DAO
                  </p>
                </div>

                <div className="bg-secondary/30 rounded-lg p-4 space-y-2">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-accent" />
                    What You'll Receive
                  </h3>
                  <ul className="space-y-1 text-sm text-muted-foreground ml-7">
                    <li>• Gulag Wallet with 1,000,000 Gulag coins starter balance</li>
                    <li>• Payok Wallet with 1,000 Payok coins</li>
                    <li>• Test ICP Wallet with 100 ICP starter balance</li>
                    <li>• Raw Recruit participation level</li>
                    <li>• Permanent registration in the DAO</li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  className="w-full py-6 text-lg"
                  disabled={createPersona.isPending}
                >
                  {createPersona.isPending ? (
                    <>
                      <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      Creating Persona...
                    </>
                  ) : (
                    'Create Persona'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Show persona details and confirmation
  const dateRecruited = new Date(Number(persona.metadata.dateRecruited) / 1000000);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Status Banner */}
        <Card className={`border-2 ${persona.confirmed ? 'border-accent bg-accent/5' : 'border-primary/50 bg-primary/5'}`}>
          <CardContent className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {persona.confirmed ? (
                  <CheckCircle2 className="h-8 w-8 text-accent" />
                ) : (
                  <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                )}
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    {persona.confirmed ? 'Persona Confirmed' : 'Persona Created'}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {persona.confirmed 
                      ? 'Your persona is active and ready' 
                      : 'Review your details and confirm to activate'}
                  </p>
                </div>
              </div>
              {!persona.confirmed && (
                <Button
                  onClick={handleConfirmPersona}
                  disabled={confirmPersona.isPending}
                  size="lg"
                  className="bg-accent hover:bg-accent/90"
                >
                  {confirmPersona.isPending ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      Confirming...
                    </>
                  ) : (
                    'Confirm Persona'
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Persona Details */}
        <Card className="border-primary/20 bg-card/80 backdrop-blur-md shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl text-primary flex items-center gap-2">
              <User className="h-6 w-6" />
              Persona Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Lore Name</Label>
                <p className="text-lg font-semibold text-foreground">{persona.metadata.loreName}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm flex items-center gap-1">
                  <Award className="h-4 w-4" />
                  Participation Level
                </Label>
                <Badge variant="secondary" className="text-base px-3 py-1">
                  {persona.metadata.participationLevel}
                </Badge>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Date Recruited
                </Label>
                <p className="text-lg font-semibold text-foreground">
                  {dateRecruited.toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Wallets Section */}
        <div>
          <div className="mb-4 flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold text-primary">Your Wallets</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Gulag Wallet */}
            <Card className="border-accent/30 bg-gradient-to-br from-accent/10 to-card/80 backdrop-blur-md shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl text-accent flex items-center gap-2">
                  <img src="/assets/generated/wallet-icon.dim_64x64.png" alt="Wallet" className="h-6 w-6" />
                  Gulag Wallet
                </CardTitle>
                <CardDescription>Gulag-Specific Transactions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Wallet ID</Label>
                  <p className="text-xs font-mono bg-secondary/50 p-2 rounded break-all">
                    {persona.gulagWallet.id}
                  </p>
                </div>
                <Separator />
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">Balance</Label>
                  <p className="text-3xl font-bold text-accent">
                    {Number(persona.gulagWallet.balance).toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">Gulag Coins</p>
                </div>
                {persona.confirmed && (
                  <div className="flex items-center gap-2 text-xs text-accent">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Registered & Active</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payok Wallet */}
            <Card className="border-primary/20 bg-card/80 backdrop-blur-md shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl text-primary flex items-center gap-2">
                  <img src="/assets/generated/wallet-icon.dim_64x64.png" alt="Wallet" className="h-6 w-6" />
                  Payok Wallet
                </CardTitle>
                <CardDescription>Internal DAO Currency</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Wallet ID</Label>
                  <p className="text-xs font-mono bg-secondary/50 p-2 rounded break-all">
                    {persona.payokWallet.id}
                  </p>
                </div>
                <Separator />
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">Balance</Label>
                  <p className="text-3xl font-bold text-accent">
                    {Number(persona.payokWallet.balance).toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">Payok Coins</p>
                </div>
                {persona.confirmed && (
                  <div className="flex items-center gap-2 text-xs text-accent">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Registered & Active</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* ICP Wallet */}
            <Card className="border-primary/20 bg-card/80 backdrop-blur-md shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl text-primary flex items-center gap-2">
                  <img src="/assets/generated/wallet-icon.dim_64x64.png" alt="Wallet" className="h-6 w-6" />
                  Test ICP Wallet
                </CardTitle>
                <CardDescription>Internet Computer Protocol</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Wallet ID</Label>
                  <p className="text-xs font-mono bg-secondary/50 p-2 rounded break-all">
                    {persona.icpWallet.id}
                  </p>
                </div>
                <Separator />
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">Balance</Label>
                  <p className="text-3xl font-bold text-accent">
                    {Number(persona.icpWallet.balance).toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">ICP</p>
                </div>
                {persona.confirmed && (
                  <div className="flex items-center gap-2 text-xs text-accent">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Registered & Active</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Info Card */}
        <Card className="border-primary/20 bg-secondary/20">
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground text-center">
              All three wallets are registered with the POC ControllerUtility. 
              Your persona and wallet transactions are stored persistently on the Internet Computer.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
