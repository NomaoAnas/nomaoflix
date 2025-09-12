import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Check, Crown, CreditCard } from 'lucide-react';

const Premium = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    const premiumStatus = localStorage.getItem('isPremium') === 'true';
    setIsAuthenticated(authStatus);
    setIsPremium(premiumStatus);
    
    if (!authStatus) {
      navigate('/login');
    }
  }, [navigate]);
  
  const handleUpgrade = (plan: string) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    navigate(`/checkout?plan=${plan}`);
  };
  
  const premiumFeatures = [
    "Accès illimité à tout le contenu Premium",
    "Vidéos en qualité 4K Ultra HD",
    "Audio Dolby Atmos®",
    "Téléchargements pour regarder hors ligne",
    "Visionnage simultané sur 4 appareils",
    "Sans publicités",
    "Accès prioritaire aux nouveautés",
    "Support client prioritaire"
  ];
  
  return (
    <div className="flex flex-col min-h-screen bg-netflux-black">
      <Navbar />
      
      <main className="flex-grow pt-24 pb-12">
        {isPremium ? (
          
          <div className="container mx-auto px-4 py-12">
            <div className="max-w-3xl mx-auto bg-gradient-to-b from-netflux-dark to-black rounded-lg shadow-xl overflow-hidden">
              <div className="bg-netflux-red text-white p-8 text-center">
                <div className="inline-flex rounded-full bg-white/20 p-3 mb-4">
                  <Check className="h-8 w-8" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Vous êtes déjà Premium !</h1>
                <p className="text-white/80">
                  Profitez de votre accès illimité à tout notre contenu exclusif.
                </p>
              </div>
              
              <div className="p-8 text-center">
                <h2 className="text-xl font-medium text-white mb-6">Votre abonnement inclut :</h2>
                
                <ul className="space-y-4 text-left mb-8 max-w-md mx-auto">
                  {premiumFeatures.map((feature, index) => (
                    <li key={index} className="flex items-center text-white">
                      <Check className="h-5 w-5 text-netflux-red mr-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    className="bg-netflux-red hover:bg-netflux-red/90 text-white"
                    size="lg"
                    onClick={() => navigate('/')}
                  >
                    Découvrir du contenu exclusif
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => navigate('/profile')}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    Gérer mon abonnement
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <div className="inline-flex rounded-full bg-netflux-red/20 p-3 mb-4">
                <Crown className="h-8 w-8 text-netflux-red" />
              </div>
              <h1 className="text-4xl font-bold text-white mb-4">Passez à Premium</h1>
              <p className="text-xl text-netflux-gray max-w-2xl mx-auto">
                Débloquez l'accès complet à tout notre catalogue avec l'abonnement Premium.
              </p>
            </div>
            
            <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8 mb-16">
              {/* Plan Gratuit */}
              <div className="bg-gradient-to-b from-netflux-dark to-black rounded-lg p-6 border border-netflux-gray/20">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-medium text-white mb-2">Plan Gratuit</h2>
                  <p className="text-3xl font-bold text-white mb-1">0€ <span className="text-sm font-normal text-netflux-gray">/mois</span></p>
                  <p className="text-netflux-gray">Accès limité</p>
                </div>
                
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start text-netflux-light">
                    <Check className="h-5 w-5 text-netflux-gray mt-0.5 mr-2" />
                    <span>Accès au contenu gratuit</span>
                  </li>
                  <li className="flex items-start text-netflux-light">
                    <Check className="h-5 w-5 text-netflux-gray mt-0.5 mr-2" />
                    <span>Qualité vidéo standard</span>
                  </li>
                  <li className="flex items-start text-netflux-gray line-through">
                    <svg className="h-5 w-5 mt-0.5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Contenu Premium</span>
                  </li>
                  <li className="flex items-start text-netflux-gray line-through">
                    <svg className="h-5 w-5 mt-0.5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Téléchargements hors ligne</span>
                  </li>
                </ul>
                
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-netflux-gray/30 text-white"
                  disabled
                >
                  Plan Actuel
                </Button>
              </div>
              
              {/* Plan Mensuel */}
              <div className="bg-gradient-to-b from-netflux-dark/80 to-black rounded-lg p-6 border border-netflux-red/30 shadow-lg relative">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-medium text-white mb-2">Premium Mensuel</h2>
                  <p className="text-3xl font-bold text-white mb-1">9,99€ <span className="text-sm font-normal text-netflux-gray">/mois</span></p>
                  <p className="text-netflux-gray">Annulable à tout moment</p>
                </div>
                
                <ul className="space-y-4 mb-8">
                  {premiumFeatures.slice(0, 6).map((feature, index) => (
                    <li key={index} className="flex items-start text-white">
                      <Check className="h-5 w-5 text-netflux-red mt-0.5 mr-2" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button
                  className="w-full bg-netflux-red hover:bg-netflux-red/90 text-white"
                  size="lg"
                  onClick={() => handleUpgrade('monthly')}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  S'abonner
                </Button>
              </div>
              
              {/* Plan Annuel */}
              <div className="bg-gradient-to-b from-netflux-dark/80 to-black rounded-lg p-6 border border-netflux-red/30 shadow-lg relative">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-netflux-red text-white text-xs font-semibold py-1 px-3 rounded-full">
                    ÉCONOMISEZ 17%
                  </span>
                </div>
                
                <div className="text-center mb-6 mt-3">
                  <h2 className="text-xl font-medium text-white mb-2">Premium Annuel</h2>
                  <p className="text-3xl font-bold text-white mb-1">99,99€ <span className="text-sm font-normal text-netflux-gray">/an</span></p>
                  <p className="text-netflux-gray">8,33€/mois</p>
                </div>
                
                <ul className="space-y-4 mb-8">
                  {premiumFeatures.slice(0, 6).map((feature, index) => (
                    <li key={index} className="flex items-start text-white">
                      <Check className="h-5 w-5 text-netflux-red mt-0.5 mr-2" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button
                  className="w-full bg-netflux-red hover:bg-netflux-red/90 text-white"
                  size="lg"
                  onClick={() => handleUpgrade('yearly')}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  S'abonner
                </Button>
              </div>
            </div>
            
            {/* FAQ */}
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">Questions fréquentes</h2>
              </div>
              
              <div className="space-y-4">
                <div className="bg-netflux-dark/50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-white mb-2">
                    Qu'est-ce que le contenu Premium ?
                  </h3>
                  <p className="text-netflux-gray">
                    Le contenu Premium comprend des films et séries exclusifs, des avant-premières et des productions originales de haute qualité, uniquement disponibles pour les abonnés Premium.
                  </p>
                </div>
                
                <div className="bg-netflux-dark/50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-white mb-2">
                    Comment puis-je annuler mon abonnement ?
                  </h3>
                  <p className="text-netflux-gray">
                    Vous pouvez annuler votre abonnement à tout moment depuis votre profil. L'accès Premium restera disponible jusqu'à la fin de la période de facturation en cours.
                  </p>
                </div>
                
                <div className="bg-netflux-dark/50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-white mb-2">
                    Quels sont les modes de paiement acceptés ?
                  </h3>
                  <p className="text-netflux-gray">
                    Nous acceptons toutes les cartes bancaires (Visa, Mastercard, American Express) ainsi que PayPal. Tous les paiements sont sécurisés avec un chiffrement SSL.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default Premium;
