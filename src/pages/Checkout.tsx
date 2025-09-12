
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { Check, CreditCard, Shield, Lock } from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  popular?: boolean;
}

const plans: Plan[] = [
  {
    id: 'monthly',
    name: 'Premium Mensuel',
    price: 9.99,
    period: 'mois',
    description: 'Accès complet, annulable à tout moment'
  },
  {
    id: 'yearly',
    name: 'Premium Annuel',
    price: 99.99,
    period: 'an',
    description: 'Économisez 17% avec le plan annuel',
    popular: true
  }
];

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState(searchParams.get('plan') || 'monthly');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvc: '',
    name: ''
  });
  const [billingData, setBillingData] = useState({
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'FR'
  });

  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    if (!authStatus) {
      navigate('/login');
    }
  }, [navigate]);

  const selectedPlanData = plans.find(plan => plan.id === selectedPlan);

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleCardChange = (field: string, value: string) => {
    if (field === 'number') {
      setCardData({ ...cardData, [field]: formatCardNumber(value) });
    } else if (field === 'expiry') {
      setCardData({ ...cardData, [field]: formatExpiry(value) });
    } else {
      setCardData({ ...cardData, [field]: value });
    }
  };

  const validateForm = () => {
    if (paymentMethod === 'card') {
      const { number, expiry, cvc, name } = cardData;
      if (!number || !expiry || !cvc || !name) {
        toast({
          title: "Erreur",
          description: "Veuillez remplir tous les champs de la carte",
          variant: "destructive",
        });
        return false;
      }
      if (number.replace(/\s/g, '').length < 16) {
        toast({
          title: "Erreur",
          description: "Numéro de carte invalide",
          variant: "destructive",
        });
        return false;
      }
    }
    
    const { email, address, city, postalCode } = billingData;
    if (!email || !address || !city || !postalCode) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs de facturation",
        variant: "destructive",
      });
      return false;
    }
    
    return true;
  };

  const handlePayment = async () => {
    if (!validateForm()) return;
    
    setIsProcessing(true);
    
    // Simuler le traitement du paiement
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Enregistrer l'abonnement
    localStorage.setItem('isPremium', 'true');
    localStorage.setItem('subscriptionPlan', selectedPlan);
    localStorage.setItem('subscriptionDate', new Date().toISOString());
    localStorage.setItem('paymentMethod', paymentMethod);
    
    toast({
      title: "Paiement réussi !",
      description: "Bienvenue dans nomaoflix Premium !",
    });
    
    navigate('/checkout/success');
  };

  const premiumFeatures = [
    "Accès illimité à tout le contenu Premium",
    "Vidéos en qualité 4K Ultra HD",
    "Audio Dolby Atmos®",
    "Téléchargements pour regarder hors ligne",
    "Visionnage simultané sur 4 appareils",
    "Sans publicités"
  ];

  return (
    <div className="flex flex-col min-h-screen bg-netflux-black">
      <Navbar />
      
      <main className="flex-grow pt-24 pb-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">Finaliser votre abonnement</h1>
            <p className="text-netflux-gray">Choisissez votre plan et complétez votre paiement</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Colonne de gauche - Sélection du plan et paiement */}
            <div className="space-y-6">
              {/* Sélection du plan */}
              <Card className="bg-netflux-dark border-netflux-dark/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Choisir votre plan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan}>
                    {plans.map((plan) => (
                      <div key={plan.id} className={`relative border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedPlan === plan.id 
                          ? 'border-netflux-red bg-netflux-red/10' 
                          : 'border-netflux-gray/30 hover:border-netflux-gray/50'
                      }`}>
                        {plan.popular && (
                          <div className="absolute -top-2 left-4">
                            <span className="bg-netflux-red text-white text-xs font-semibold py-1 px-3 rounded-full">
                              POPULAIRE
                            </span>
                          </div>
                        )}
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value={plan.id} id={plan.id} />
                          <div className="flex-1">
                            <Label htmlFor={plan.id} className="text-white font-medium cursor-pointer">
                              {plan.name}
                            </Label>
                            <p className="text-sm text-netflux-gray mt-1">{plan.description}</p>
                            <p className="text-lg font-bold text-white mt-2">
                              {plan.price}€ <span className="text-sm font-normal text-netflux-gray">/ {plan.period}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* Méthode de paiement */}
              <Card className="bg-netflux-dark border-netflux-dark/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Méthode de paiement
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="card" id="card" />
                      <Label htmlFor="card">Carte bancaire</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="paypal" id="paypal" />
                      <Label htmlFor="paypal">PayPal</Label>
                    </div>
                  </RadioGroup>

                  {paymentMethod === 'card' && (
                    <div className="space-y-4 mt-4 p-4 border border-netflux-gray/30 rounded-lg">
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <Label htmlFor="card-name">Nom sur la carte</Label>
                          <Input
                            id="card-name"
                            placeholder="John Doe"
                            value={cardData.name}
                            onChange={(e) => handleCardChange('name', e.target.value)}
                            className="bg-netflux-dark/70"
                          />
                        </div>
                        <div>
                          <Label htmlFor="card-number">Numéro de carte</Label>
                          <Input
                            id="card-number"
                            placeholder="1234 5678 9012 3456"
                            value={cardData.number}
                            onChange={(e) => handleCardChange('number', e.target.value)}
                            maxLength={19}
                            className="bg-netflux-dark/70"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="card-expiry">MM/AA</Label>
                            <Input
                              id="card-expiry"
                              placeholder="12/25"
                              value={cardData.expiry}
                              onChange={(e) => handleCardChange('expiry', e.target.value)}
                              maxLength={5}
                              className="bg-netflux-dark/70"
                            />
                          </div>
                          <div>
                            <Label htmlFor="card-cvc">CVC</Label>
                            <Input
                              id="card-cvc"
                              placeholder="123"
                              value={cardData.cvc}
                              onChange={(e) => handleCardChange('cvc', e.target.value)}
                              maxLength={3}
                              className="bg-netflux-dark/70"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Informations de facturation */}
              <Card className="bg-netflux-dark border-netflux-dark/50">
                <CardHeader>
                  <CardTitle>Informations de facturation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="votre@email.com"
                      value={billingData.email}
                      onChange={(e) => setBillingData({...billingData, email: e.target.value})}
                      className="bg-netflux-dark/70"
                    />
                  </div>
                  <div>
                    <Label htmlFor="address">Adresse</Label>
                    <Input
                      id="address"
                      placeholder="123 Rue de la Paix"
                      value={billingData.address}
                      onChange={(e) => setBillingData({...billingData, address: e.target.value})}
                      className="bg-netflux-dark/70"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">Ville</Label>
                      <Input
                        id="city"
                        placeholder="Paris"
                        value={billingData.city}
                        onChange={(e) => setBillingData({...billingData, city: e.target.value})}
                        className="bg-netflux-dark/70"
                      />
                    </div>
                    <div>
                      <Label htmlFor="postal">Code postal</Label>
                      <Input
                        id="postal"
                        placeholder="75001"
                        value={billingData.postalCode}
                        onChange={(e) => setBillingData({...billingData, postalCode: e.target.value})}
                        className="bg-netflux-dark/70"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Colonne de droite - Résumé */}
            <div className="space-y-6">
              <Card className="bg-netflux-dark border-netflux-dark/50 sticky top-24">
                <CardHeader>
                  <CardTitle>Résumé de la commande</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedPlanData && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-netflux-gray">{selectedPlanData.name}</span>
                        <span className="text-white font-medium">{selectedPlanData.price}€</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-netflux-gray">TVA (20%)</span>
                        <span className="text-white font-medium">{(selectedPlanData.price * 0.2).toFixed(2)}€</span>
                      </div>
                      <hr className="border-netflux-gray/30" />
                      <div className="flex justify-between text-lg font-bold">
                        <span className="text-white">Total</span>
                        <span className="text-white">{(selectedPlanData.price * 1.2).toFixed(2)}€</span>
                      </div>
                    </>
                  )}

                  <div className="mt-6 space-y-3">
                    <h4 className="text-white font-medium">Votre abonnement inclut :</h4>
                    {premiumFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-netflux-red" />
                        <span className="text-sm text-netflux-gray">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-4 border-t border-netflux-gray/30">
                    <Button
                      onClick={handlePayment}
                      disabled={isProcessing}
                      className="w-full bg-netflux-red hover:bg-netflux-red/90 text-white"
                      size="lg"
                    >
                      {isProcessing ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Traitement en cours...
                        </div>
                      ) : (
                        `Payer ${selectedPlanData ? (selectedPlanData.price * 1.2).toFixed(2) : '0'}€`
                      )}
                    </Button>
                  </div>

                  <div className="flex items-center justify-center gap-1 text-xs text-netflux-gray mt-4">
                    <Lock className="h-3 w-3" />
                    Paiement sécurisé avec chiffrement SSL
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Checkout;
