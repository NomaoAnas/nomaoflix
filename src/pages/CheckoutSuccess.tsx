
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Download, Play, Star } from 'lucide-react';

const CheckoutSuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    const premiumStatus = localStorage.getItem('isPremium') === 'true';
    
    if (!authStatus || !premiumStatus) {
      navigate('/premium');
    }
  }, [navigate]);

  const subscriptionPlan = localStorage.getItem('subscriptionPlan');
  const subscriptionDate = localStorage.getItem('subscriptionDate');

  const features = [
    {
      icon: Play,
      title: "Streaming illimité",
      description: "Accédez à tout notre catalogue Premium sans limitations"
    },
    {
      icon: Download,
      title: "Téléchargements",
      description: "Téléchargez vos contenus favoris pour les regarder hors ligne"
    },
    {
      icon: Star,
      title: "Qualité 4K",
      description: "Profitez de la meilleure qualité vidéo disponible"
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-netflux-black">
      <Navbar />
      
      <main className="flex-grow pt-24 pb-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-8">
            <div className="inline-flex rounded-full bg-green-500/20 p-3 mb-4">
              <CheckCircle className="h-12 w-12 text-green-500" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-4">
              Félicitations !
            </h1>
            <p className="text-xl text-netflux-gray">
              Votre abonnement Premium a été activé avec succès
            </p>
          </div>

          <Card className="bg-netflux-dark border-netflux-dark/50 mb-8">
            <CardHeader>
              <CardTitle className="text-center">Détails de votre abonnement</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div>
                <p className="text-netflux-gray">Plan sélectionné</p>
                <p className="text-xl font-semibold text-white">
                  {subscriptionPlan === 'yearly' ? 'Premium Annuel' : 'Premium Mensuel'}
                </p>
              </div>
              
              {subscriptionDate && (
                <div>
                  <p className="text-netflux-gray">Date d'activation</p>
                  <p className="text-white">
                    {new Date(subscriptionDate).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              )}

              <div className="pt-4">
                <p className="text-sm text-netflux-gray mb-4">
                  Vous recevrez un email de confirmation dans quelques minutes.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button 
                    onClick={() => navigate('/')}
                    className="bg-netflux-red hover:bg-netflux-red/90"
                  >
                    Découvrir le contenu Premium
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => navigate('/profile')}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    Gérer mon abonnement
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-netflux-dark/50 border-netflux-dark/50 text-center">
                <CardContent className="pt-6">
                  <div className="inline-flex rounded-full bg-netflux-red/20 p-3 mb-4">
                    <feature.icon className="h-6 w-6 text-netflux-red" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-netflux-gray">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-gradient-to-r from-netflux-red/20 to-netflux-red/10 border-netflux-red/30">
            <CardContent className="pt-6 text-center">
              <h3 className="text-xl font-semibold text-white mb-2">
                Prêt à commencer ?
              </h3>
              <p className="text-netflux-gray mb-4">
                Explorez dès maintenant notre catalogue exclusif de contenu Premium
              </p>
              <Button 
                onClick={() => navigate('/')}
                className="bg-netflux-red hover:bg-netflux-red/90"
                size="lg"
              >
                Commencer à regarder
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default CheckoutSuccess;
