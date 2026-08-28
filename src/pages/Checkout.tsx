import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { useToast } from '@/hooks/use-toast';
import {
  Check,
  CreditCard,
  Lock,
  ShieldCheck,
  Crown,
  Loader2,
  Wallet,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Plan {
  id: 'monthly' | 'yearly';
  name: string;
  price: number;
  period: string;
  description: string;
  badge?: string;
}

const plans: Plan[] = [
  {
    id: 'monthly',
    name: 'Premium Mensuel',
    price: 9.99,
    period: 'mois',
    description: 'Sans engagement, annulable à tout moment',
  },
  {
    id: 'yearly',
    name: 'Premium Annuel',
    price: 99.99,
    period: 'an',
    description: 'Soit 8,33 € par mois — 2 mois offerts',
    badge: 'Économisez 17 %',
  },
];

const premiumFeatures = [
  'Catalogue Premium complet',
  'Vidéo 4K Ultra HD + HDR',
  'Audio Dolby Atmos®',
  'Téléchargements hors-ligne',
  '4 écrans simultanés',
  'Aucune publicité',
];

const inputClass =
  'h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white placeholder:text-white/25 transition-colors duration-300 focus:border-flix-red/50 focus:bg-white/[0.07] focus:outline-none';

const labelClass = 'mb-2 block text-[13px] font-medium text-white/60';

const formatCardNumber = (value: string) =>
  value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();

const formatExpiry = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const planParam = searchParams.get('plan');
  const [selectedPlan, setSelectedPlan] = useState<Plan['id']>(
    planParam === 'yearly' ? 'yearly' : 'monthly'
  );
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal'>('card');
  const [isProcessing, setIsProcessing] = useState(false);

  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', name: '' });
  const [billing, setBilling] = useState({
    email: localStorage.getItem('userEmail') || '',
    address: '',
    city: '',
    postalCode: '',
    country: 'FR',
  });

  useEffect(() => {
    if (localStorage.getItem('isAuthenticated') !== 'true') navigate('/login');
  }, [navigate]);

  const plan = plans.find((item) => item.id === selectedPlan) as Plan;
  const vat = Math.round(plan.price * 0.2 * 100) / 100;

  const validate = () => {
    if (paymentMethod === 'card') {
      if (!card.number || !card.expiry || !card.cvc || !card.name) {
        toast({
          title: 'Informations incomplètes',
          description: 'Renseignez tous les champs de la carte bancaire.',
          variant: 'destructive',
        });
        return false;
      }
      if (card.number.replace(/\s/g, '').length < 16) {
        toast({
          title: 'Carte invalide',
          description: 'Le numéro de carte doit comporter 16 chiffres.',
          variant: 'destructive',
        });
        return false;
      }
    }

    if (!billing.email || !billing.address || !billing.city || !billing.postalCode) {
      toast({
        title: 'Adresse incomplète',
        description: 'Renseignez tous les champs de facturation.',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handlePayment = async () => {
    if (!validate()) return;

    setIsProcessing(true);
    // Traitement de paiement simulé
    await new Promise((resolve) => setTimeout(resolve, 2200));

    localStorage.setItem('isPremium', 'true');
    localStorage.setItem('subscriptionPlan', selectedPlan);
    localStorage.setItem('subscriptionDate', new Date().toISOString());
    localStorage.setItem('paymentMethod', paymentMethod === 'card' ? 'Carte bancaire' : 'PayPal');

    toast({ title: 'Paiement accepté', description: 'Bienvenue dans NomaoFlix Premium !' });
    navigate('/checkout/success');
  };

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 pb-20 pt-28 lg:pt-32">
        <div className="shell max-w-6xl">
          <button
            type="button"
            onClick={() => navigate('/premium')}
            className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-white/40 transition-colors hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Retour aux formules
          </button>

          <div className="mb-10 max-w-xl">
            <span className="badge-premium mb-4">
              <Crown className="h-3 w-3" />
              Premium
            </span>
            <h1 className="mb-3 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
              Finaliser votre abonnement
            </h1>
            <p className="text-[15px] text-white/45">
              Paiement sécurisé — vous pouvez résilier à tout moment depuis votre profil.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
            {/* Colonne formulaire */}
            <div className="space-y-5">
              {/* Formule */}
              <section className="surface p-6 sm:p-7">
                <h2 className="mb-5 font-display text-base font-bold text-white">
                  1. Choisissez votre formule
                </h2>

                <div className="grid gap-3 sm:grid-cols-2">
                  {plans.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPlan(item.id)}
                      className={cn(
                        'relative rounded-2xl border p-5 text-left transition-all duration-300',
                        selectedPlan === item.id
                          ? 'border-flix-red/60 bg-flix-red/[0.08]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      )}
                    >
                      {item.badge && (
                        <span className="absolute -top-2.5 right-4 rounded-full bg-flix-red px-2.5 py-0.5 text-[10px] font-bold text-white">
                          {item.badge}
                        </span>
                      )}

                      <span
                        className={cn(
                          'mb-3 flex h-5 w-5 items-center justify-center rounded-full border transition-colors',
                          selectedPlan === item.id
                            ? 'border-flix-red bg-flix-red text-white'
                            : 'border-white/25'
                        )}
                      >
                        {selectedPlan === item.id && <Check className="h-3 w-3" />}
                      </span>

                      <p className="text-sm font-semibold text-white">{item.name}</p>
                      <p className="mb-2 mt-1 font-display text-2xl font-black text-white">
                        {item.price.toFixed(2).replace('.', ',')} €
                        <span className="ml-1 text-xs font-normal text-white/35">
                          / {item.period}
                        </span>
                      </p>
                      <p className="text-[12px] leading-relaxed text-white/40">{item.description}</p>
                    </button>
                  ))}
                </div>
              </section>

              {/* Paiement */}
              <section className="surface p-6 sm:p-7">
                <h2 className="mb-5 font-display text-base font-bold text-white">
                  2. Moyen de paiement
                </h2>

                <div className="mb-6 flex gap-2">
                  {[
                    { value: 'card' as const, label: 'Carte bancaire', icon: CreditCard },
                    { value: 'paypal' as const, label: 'PayPal', icon: Wallet },
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setPaymentMethod(value)}
                      className={cn(
                        'flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-[13px] font-medium transition-all duration-300',
                        paymentMethod === value
                          ? 'border-flix-red/60 bg-flix-red/10 text-white'
                          : 'border-white/10 bg-white/[0.02] text-white/50 hover:border-white/25 hover:text-white'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </button>
                  ))}
                </div>

                {paymentMethod === 'card' ? (
                  <div className="space-y-4">
                    {/* Aperçu de carte */}
                    <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-flix-elevated via-flix-surface to-flix-void p-5 ring-1 ring-white/10">
                      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-flix-red/20 blur-3xl" />
                      <div className="relative">
                        <div className="mb-8 flex items-start justify-between">
                          <span className="h-8 w-11 rounded-md bg-gradient-to-br from-flix-gold/80 to-flix-gold/40" />
                          <CreditCard className="h-5 w-5 text-white/40" />
                        </div>
                        <p className="mb-5 font-mono text-lg tracking-[0.18em] text-white/85">
                          {card.number || '•••• •••• •••• ••••'}
                        </p>
                        <div className="flex items-end justify-between text-[11px] uppercase tracking-wider">
                          <div>
                            <p className="mb-0.5 text-white/30">Titulaire</p>
                            <p className="text-white/75">{card.name || 'NOM PRÉNOM'}</p>
                          </div>
                          <div className="text-right">
                            <p className="mb-0.5 text-white/30">Expire</p>
                            <p className="text-white/75">{card.expiry || 'MM/AA'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Numéro de carte</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="1234 5678 9012 3456"
                        value={card.number}
                        onChange={(e) =>
                          setCard((current) => ({
                            ...current,
                            number: formatCardNumber(e.target.value),
                          }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Titulaire de la carte</label>
                      <input
                        type="text"
                        placeholder="Nom inscrit sur la carte"
                        value={card.name}
                        onChange={(e) =>
                          setCard((current) => ({ ...current, name: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Expiration</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="MM/AA"
                          value={card.expiry}
                          onChange={(e) =>
                            setCard((current) => ({
                              ...current,
                              expiry: formatExpiry(e.target.value),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>CVC</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="123"
                          maxLength={4}
                          value={card.cvc}
                          onChange={(e) =>
                            setCard((current) => ({
                              ...current,
                              cvc: e.target.value.replace(/\D/g, '').slice(0, 4),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center">
                    <Wallet className="mx-auto mb-3 h-8 w-8 text-white/25" />
                    <p className="text-sm text-white/55">
                      Vous serez redirigé vers PayPal pour finaliser le paiement en toute sécurité.
                    </p>
                  </div>
                )}
              </section>

              {/* Facturation */}
              <section className="surface p-6 sm:p-7">
                <h2 className="mb-5 font-display text-base font-bold text-white">
                  3. Adresse de facturation
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Adresse e-mail</label>
                    <input
                      type="email"
                      placeholder="vous@exemple.com"
                      value={billing.email}
                      onChange={(e) =>
                        setBilling((current) => ({ ...current, email: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Adresse</label>
                    <input
                      type="text"
                      placeholder="12 rue des Cinémas"
                      value={billing.address}
                      onChange={(e) =>
                        setBilling((current) => ({ ...current, address: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Ville</label>
                      <input
                        type="text"
                        placeholder="Paris"
                        value={billing.city}
                        onChange={(e) =>
                          setBilling((current) => ({ ...current, city: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Code postal</label>
                      <input
                        type="text"
                        placeholder="75001"
                        value={billing.postalCode}
                        onChange={(e) =>
                          setBilling((current) => ({ ...current, postalCode: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Récapitulatif */}
            <aside className="lg:sticky lg:top-24">
              <div className="surface overflow-hidden">
                <div className="border-b border-white/[0.07] p-6">
                  <h2 className="mb-5 font-display text-base font-bold text-white">
                    Récapitulatif
                  </h2>

                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white">{plan.name}</p>
                      <p className="mt-0.5 text-[12px] text-white/35">
                        Renouvellement automatique
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-white">
                      {plan.price.toFixed(2).replace('.', ',')} €
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-white/[0.07] pt-4 text-[13px]">
                    <div className="flex justify-between text-white/45">
                      <span>Sous-total</span>
                      <span>{(plan.price - vat).toFixed(2).replace('.', ',')} €</span>
                    </div>
                    <div className="flex justify-between text-white/45">
                      <span>TVA (20 %)</span>
                      <span>{vat.toFixed(2).replace('.', ',')} €</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-end justify-between border-t border-white/[0.07] pt-4">
                    <span className="text-sm font-medium text-white">Total</span>
                    <span className="font-display text-2xl font-black text-white">
                      {plan.price.toFixed(2).replace('.', ',')} €
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <button
                    type="button"
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="btn-red w-full py-3.5 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Traitement...
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        Payer {plan.price.toFixed(2).replace('.', ',')} €
                      </>
                    )}
                  </button>

                  <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-white/30">
                    <ShieldCheck className="h-3 w-3" />
                    Paiement chiffré — résiliable en un clic
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-5">
                    {premiumFeatures.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-[12px] text-white/50">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-flix-red/15 text-flix-red">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

    </div>
  );
};

export default Checkout;
