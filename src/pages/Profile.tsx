import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { LogOut, Settings, CreditCard, User, Crown, Calendar, AlertTriangle } from 'lucide-react';
import { mockUser, updateUserPreferences } from '@/services/mockData';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [user, setUser] = useState<typeof mockUser | null>(null);
  const [preferences, setPreferences] = useState({
    language: 'Français',
    subtitlesEnabled: true,
    autoplay: true,
    notifications: true
  });

  useEffect(() => {
    const checkAuth = () => {
      const authStatus = localStorage.getItem('isAuthenticated') === 'true';
      const premiumStatus = localStorage.getItem('isPremium') === 'true';
      
      if (!authStatus) {
        toast({
          title: "Accès refusé",
          description: "Veuillez vous connecter pour accéder à cette page.",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }
      
      // Get real user data from localStorage or use fallback
      const userName = localStorage.getItem('userName') || 'Utilisateur';
      const userEmail = localStorage.getItem('userEmail') || 'user@example.com';
      
      setIsAuthenticated(authStatus);
      setIsPremium(premiumStatus);
      
      // Create user object with real data
      const realUser = {
        ...mockUser,
        name: userName,
        email: userEmail,
        isPremium: premiumStatus
      };
      
      setUser(realUser);
      setPreferences(mockUser.preferences);
    };
    
    checkAuth();
  }, [navigate, toast]);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('isPremium');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('subscriptionPlan');
    localStorage.removeItem('subscriptionDate');
    localStorage.removeItem('paymentMethod');
    
    toast({
      title: "Déconnexion réussie",
      description: "Vous avez été déconnecté avec succès.",
    });
    
    navigate('/');
  };

  const handleSavePreferences = () => {
    updateUserPreferences(preferences);
    
    toast({
      title: "Préférences enregistrées",
      description: "Vos préférences ont été mises à jour avec succès.",
    });
  };

  const handleCancelSubscription = () => {
    localStorage.setItem('isPremium', 'false');
    localStorage.removeItem('subscriptionPlan');
    localStorage.removeItem('subscriptionDate');
    localStorage.removeItem('paymentMethod');
    setIsPremium(false);
    
    toast({
      title: "Abonnement annulé",
      description: "Votre abonnement Premium a été annulé. Vous conservez l'accès jusqu'à la fin de la période de facturation.",
    });
  };

  const getSubscriptionInfo = () => {
    const plan = localStorage.getItem('subscriptionPlan');
    const date = localStorage.getItem('subscriptionDate');
    const paymentMethod = localStorage.getItem('paymentMethod');
    
    return { plan, date, paymentMethod };
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const { plan, date, paymentMethod } = getSubscriptionInfo();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-24">
        <div className="container mx-auto px-4 pb-12 max-w-4xl">
          <div className="flex flex-col md:flex-row items-start gap-6 mb-8">
            <div className="flex-shrink-0">
              <div className="w-24 h-24 md:w-32 md:h-32 bg-netflux-red/20 rounded-full flex items-center justify-center">
                <User className="w-12 h-12 md:w-16 md:h-16 text-netflux-light" />
              </div>
            </div>
            
            <div className="flex-grow">
              <h1 className="text-3xl font-bold text-white">{user.name}</h1>
              <p className="text-netflux-gray mb-2">{user.email}</p>
              
              <div className="flex items-center gap-3 mb-4">
                {isPremium ? (
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4 text-netflux-red" />
                    <span className="inline-flex bg-netflux-red px-2 py-1 rounded-md text-xs font-medium text-white">
                      PREMIUM
                    </span>
                  </div>
                ) : (
                  <Button 
                    size="sm" 
                    onClick={() => navigate('/premium')}
                    className="bg-netflux-red hover:bg-netflux-red/90 text-white"
                  >
                    Passer au Premium
                  </Button>
                )}
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  className="text-white border-white/20 hover:bg-white/10 flex items-center gap-1"
                >
                  <LogOut className="h-4 w-4" />
                  Déconnexion
                </Button>
              </div>
            </div>
          </div>
          
          <Tabs defaultValue="preferences">
            <TabsList className="bg-netflux-dark/70 mb-6 w-full">
              <TabsTrigger value="preferences" className="flex-1">
                <Settings className="mr-2 h-4 w-4" />
                Préférences
              </TabsTrigger>
              <TabsTrigger value="subscription" className="flex-1">
                <CreditCard className="mr-2 h-4 w-4" />
                Abonnement
              </TabsTrigger>
              <TabsTrigger value="account" className="flex-1">
                <User className="mr-2 h-4 w-4" />
                Compte
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="preferences">
              <Card className="bg-netflux-dark border-netflux-dark/50">
                <CardHeader>
                  <CardTitle>Préférences de visionnage</CardTitle>
                  <CardDescription>
                    Personnalisez votre expérience de visionnage
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-white">Langue</h3>
                    <RadioGroup 
                      defaultValue={preferences.language} 
                      onValueChange={(value) => setPreferences({...preferences, language: value})}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Français" id="lang-fr" />
                        <Label htmlFor="lang-fr">Français</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Anglais" id="lang-en" />
                        <Label htmlFor="lang-en">Anglais</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Espagnol" id="lang-es" />
                        <Label htmlFor="lang-es">Espagnol</Label>
                      </div>
                    </RadioGroup>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-white">Options de lecture</h3>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="subtitles">Sous-titres par défaut</Label>
                        <p className="text-sm text-netflux-gray">
                          Activer automatiquement les sous-titres
                        </p>
                      </div>
                      <Switch
                        id="subtitles"
                        checked={preferences.subtitlesEnabled}
                        onCheckedChange={(checked) => 
                          setPreferences({...preferences, subtitlesEnabled: checked})
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="autoplay">Lecture automatique</Label>
                        <p className="text-sm text-netflux-gray">
                          Lancer automatiquement l'épisode suivant
                        </p>
                      </div>
                      <Switch
                        id="autoplay"
                        checked={preferences.autoplay}
                        onCheckedChange={(checked) => 
                          setPreferences({...preferences, autoplay: checked})
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="notifications">Notifications</Label>
                        <p className="text-sm text-netflux-gray">
                          Recevoir des notifications sur les nouveautés
                        </p>
                      </div>
                      <Switch
                        id="notifications"
                        checked={preferences.notifications}
                        onCheckedChange={(checked) => 
                          setPreferences({...preferences, notifications: checked})
                        }
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSavePreferences} className="bg-netflux-red hover:bg-netflux-red/90">
                    Enregistrer les préférences
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="subscription">
              <Card className="bg-netflux-dark border-netflux-dark/50">
                <CardHeader>
                  <CardTitle>Abonnement</CardTitle>
                  <CardDescription>
                    Gérez votre abonnement et vos informations de paiement
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {isPremium ? (
                    <>
                      <div className="p-6 rounded-lg bg-gradient-to-r from-netflux-red/20 to-netflux-red/10 border border-netflux-red/30">
                        <div className="flex items-center gap-3 mb-4">
                          <Crown className="h-6 w-6 text-netflux-red" />
                          <h3 className="text-xl font-semibold text-white">
                            Abonnement Premium actif
                          </h3>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-netflux-gray">Plan actuel</p>
                            <p className="text-white font-medium">
                              {plan === 'yearly' ? 'Premium Annuel (99,99€/an)' : 'Premium Mensuel (9,99€/mois)'}
                            </p>
                          </div>
                          
                          {date && (
                            <div>
                              <p className="text-sm text-netflux-gray">Date d'activation</p>
                              <p className="text-white font-medium">
                                {new Date(date).toLocaleDateString('fr-FR')}
                              </p>
                            </div>
                          )}
                          
                          <div>
                            <p className="text-sm text-netflux-gray">Prochaine facturation</p>
                            <p className="text-white font-medium">
                              {plan === 'yearly' 
                                ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')
                                : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')
                              }
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-sm text-netflux-gray">Méthode de paiement</p>
                            <p className="text-white font-medium">
                              {paymentMethod === 'card' ? 'Carte bancaire ****4242' : 'PayPal'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-3">
                          <Button 
                            onClick={() => navigate('/checkout')}
                            className="bg-netflux-red hover:bg-netflux-red/90"
                          >
                            Modifier le plan
                          </Button>
                          <Button 
                            variant="outline" 
                            className="border-white/20 text-white hover:bg-white/10"
                          >
                            Modifier le paiement
                          </Button>
                        </div>
                      </div>
                      
                      <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                          <div>
                            <h4 className="text-white font-medium mb-1">Annulation d'abonnement</h4>
                            <p className="text-sm text-netflux-gray mb-3">
                              Vous pouvez annuler votre abonnement à tout moment. Vous conserverez l'accès Premium jusqu'à la fin de votre période de facturation actuelle.
                            </p>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={handleCancelSubscription}
                              className="border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/10"
                            >
                              Annuler l'abonnement
                            </Button>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="p-6 rounded-lg bg-netflux-red/10 border border-netflux-red/20">
                      <h3 className="text-lg font-medium text-white mb-2">
                        Abonnement gratuit
                      </h3>
                      <p className="text-netflux-gray mb-4">
                        Passez au Premium pour accéder à tout le contenu exclusif et aux fonctionnalités avancées.
                      </p>
                      
                      <Button 
                        onClick={() => navigate('/premium')}
                        className="bg-netflux-red hover:bg-netflux-red/90"
                      >
                        <Crown className="mr-2 h-4 w-4" />
                        Passer à Premium
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="account">
              <Card className="bg-netflux-dark border-netflux-dark/50">
                <CardHeader>
                  <CardTitle>Informations du compte</CardTitle>
                  <CardDescription>
                    Mettez à jour vos informations personnelles
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom complet</Label>
                    <Input id="name" defaultValue={user.name} className="bg-netflux-dark/70" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" defaultValue={user.email} className="bg-netflux-dark/70" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Mot de passe actuel</Label>
                    <Input id="current-password" type="password" placeholder="••••••••" className="bg-netflux-dark/70" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Nouveau mot de passe</Label>
                    <Input id="new-password" type="password" placeholder="••••••••" className="bg-netflux-dark/70" />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <Button className="w-full sm:w-auto bg-netflux-red hover:bg-netflux-red/90">
                    Enregistrer les modifications
                  </Button>
                  <Button variant="ghost" onClick={handleLogout} className="w-full sm:w-auto text-netflux-gray hover:text-white">
                    <LogOut className="mr-2 h-4 w-4" />
                    Déconnexion
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Profile;
