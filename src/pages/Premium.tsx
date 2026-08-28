import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Check, Crown, X, Sparkles, ShieldCheck, CreditCard, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const premiumFeatures = [
  'Accès illimité à tout le catalogue Premium',
  'Vidéo 4K Ultra HD + HDR',
  'Audio Dolby Atmos®',
  'Téléchargements pour le hors-ligne',
  'Jusqu’à 4 écrans simultanés',
  'Aucune publicité',
  'Accès prioritaire aux nouveautés',
  'Support client prioritaire',
];

const freeFeatures = [
  { label: 'Catalogue gratuit', included: true },
  { label: 'Qualité vidéo standard (720p)', included: true },
  { label: '1 écran à la fois', included: true },
  { label: 'Catalogue Premium', included: false },
  { label: 'Téléchargements hors-ligne', included: false },
  { label: 'Sans publicité', included: false },
];

const faq = [
  {
    q: "Qu'est-ce que le contenu Premium ?",
    a: "Le catalogue Premium regroupe les films et séries exclusifs, les avant-premières et les productions originales NomaoFlix, disponibles uniquement pour les abonnés.",
  },
  {
    q: 'Puis-je annuler à tout moment ?',
    a: "Oui. L'annulation se fait en un clic depuis votre profil. Votre accès Premium reste actif jusqu'à la fin de la période déjà réglée, sans frais supplémentaires.",
  },
  {
    q: 'Quels moyens de paiement acceptez-vous ?',
    a: 'Toutes les cartes bancaires (Visa, Mastercard, American Express) ainsi que PayPal. Les paiements sont chiffrés de bout en bout.',
  },
  {
    q: 'Sur quels appareils puis-je regarder ?',
    a: 'Sur ordinateur, mobile, tablette, TV connectée et box. Votre progression est synchronisée entre tous vos appareils.',
  },
];

const Premium = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly');

  useEffect(() => {
    setIsAuthenticated(localStorage.getItem('isAuthenticated') === 'true');
    setIsPremium(localStorage.getItem('isPremium') === 'true');
  }, []);

  const handleUpgrade = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/checkout?plan=${billing}`);
  };

  const price = billing === 'monthly' ? '9,99 €' : '99,99 €';
  const period = billing === 'monthly' ? '/ mois' : '/ an';
  const equivalent = billing === 'monthly' ? 'Facturé chaque mois' : 'Soit 8,33 € par mois';

  /* ---------- Abonné actif ---------- */
  if (isPremium) {
    return (
      <div className="page-bg flex min-h-screen flex-col">
        <Navbar />

        <main className="flex-1 pb-20 pt-32">
          <div className="shell">
            <div className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-flix-gold/20 bg-flix-surface p-8 sm:p-12">
              <div className="aurora" />

              <div className="relative text-center">
                <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-flix-gold to-flix-gold/60 text-flix-black">
                  <Crown className="h-7 w-7" />
                </span>

                <h1 className="mb-3 font-display text-3xl font-black text-white sm:text-4xl">
                  Votre abonnement Premium est actif
                </h1>
                <p className="mx-auto mb-10 max-w-md text-[15px] text-white/50">
                  Tout le catalogue est débloqué, en 4K et sans publicité.
                </p>

                <ul className="mx-auto mb-10 grid max-w-xl gap-3 text-left sm:grid-cols-2">
                  {premiumFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[13px] text-white/70">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-flix-mint/20 text-flix-mint">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap justify-center gap-3">
                  <Link to="/" className="btn-red">
                    Découvrir le catalogue exclusif
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/profile" className="btn-ghost-glass">
                    Gérer mon abonnement
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </main>

      </div>
    );
  }

  /* ---------- Page de conversion ---------- */
  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* En-tête */}
        <section className="relative overflow-hidden px-4 pb-12 pt-32 text-center lg:pt-36">
          <div className="aurora" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mb-6 flex justify-center">
              <span className="badge-premium">
                <Crown className="h-3 w-3" />
                NomaoFlix Premium
              </span>
            </div>

            <h1 className="mb-5 font-display text-4xl font-black leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Débloquez tout le catalogue,
              <span className="block bg-gradient-to-r from-flix-red-bright to-flix-gold bg-clip-text text-transparent">
                sans la moindre coupure
              </span>
            </h1>

            <p className="mx-auto mb-9 max-w-lg text-[15px] leading-relaxed text-white/50">
              Une seule formule, tout inclus. Sans engagement, résiliable en un clic.
            </p>

            {/* Sélecteur de facturation */}
            <div className="mx-auto flex w-fit items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={cn(
                  'rounded-full px-5 py-2 text-[13px] font-medium transition-all duration-300',
                  billing === 'monthly' ? 'bg-white text-flix-black' : 'text-white/50 hover:text-white'
                )}
              >
                Mensuel
              </button>
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={cn(
                  'flex items-center gap-2 rounded-full px-5 py-2 text-[13px] font-medium transition-all duration-300',
                  billing === 'yearly' ? 'bg-white text-flix-black' : 'text-white/50 hover:text-white'
                )}
              >
                Annuel
                <span
                  className={cn(
                    'rounded-full px-1.5 py-px text-[10px] font-bold',
                    billing === 'yearly' ? 'bg-flix-red text-white' : 'bg-flix-red/20 text-flix-red'
                  )}
                >
                  -17 %
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Formules */}
        <section className="shell pb-16">
          <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-2">
            {/* Gratuit */}
            <div className="surface flex flex-col p-7 sm:p-8">
              <p className="eyebrow mb-3">Formule actuelle</p>
              <h2 className="mb-1 font-display text-xl font-bold text-white">Gratuit</h2>
              <div className="mb-6 flex items-end gap-1.5">
                <span className="font-display text-4xl font-black text-white">0 €</span>
                <span className="pb-1 text-sm text-white/35">/ mois</span>
              </div>

              <ul className="mb-8 flex-1 space-y-3">
                {freeFeatures.map((feature) => (
                  <li
                    key={feature.label}
                    className={cn(
                      'flex items-start gap-2.5 text-[13px]',
                      feature.included ? 'text-white/70' : 'text-white/25'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
                        feature.included ? 'bg-white/10 text-white/60' : 'bg-white/[0.04] text-white/25'
                      )}
                    >
                      {feature.included ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
                    </span>
                    {feature.label}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled
                className="w-full cursor-default rounded-full border border-white/10 py-3 text-sm font-medium text-white/30"
              >
                Votre formule actuelle
              </button>
            </div>

            {/* Premium */}
            <div className="relative flex flex-col overflow-hidden rounded-2xl border border-flix-red/30 bg-flix-surface p-7 shadow-glow sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-flix-red/20 blur-3xl" />

              <div className="relative">
                <div className="mb-3 flex items-center justify-between">
                  <p className="eyebrow">Recommandé</p>
                  <span className="badge-premium">
                    <Sparkles className="h-2.5 w-2.5" />
                    Tout inclus
                  </span>
                </div>

                <h2 className="mb-1 font-display text-xl font-bold text-white">Premium</h2>
                <div className="mb-1 flex items-end gap-1.5">
                  <span className="font-display text-4xl font-black text-white">{price}</span>
                  <span className="pb-1 text-sm text-white/35">{period}</span>
                </div>
                <p className="mb-6 text-xs text-white/35">{equivalent}</p>

                <ul className="mb-8 space-y-3">
                  {premiumFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[13px] text-white/75">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-flix-red/20 text-flix-red">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button type="button" onClick={handleUpgrade} className="btn-red w-full">
                  <CreditCard className="h-4 w-4" />
                  {isAuthenticated ? "S'abonner maintenant" : 'Créer un compte et souscrire'}
                </button>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-white/30">
                  <ShieldCheck className="h-3 w-3" />
                  Paiement sécurisé — résiliable à tout moment
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="shell pb-20">
          <div className="mx-auto max-w-3xl">
            <div className="mb-8 text-center">
              <p className="eyebrow mb-2">Bon à savoir</p>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Questions fréquentes
              </h2>
            </div>

            <Accordion type="single" collapsible className="space-y-3">
              {faq.map((entry, index) => (
                <AccordionItem
                  key={entry.q}
                  value={`item-${index}`}
                  className="surface overflow-hidden border-b px-5"
                >
                  <AccordionTrigger className="py-5 text-left text-[15px] font-semibold text-white hover:no-underline">
                    {entry.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-[14px] leading-relaxed text-white/45">
                    {entry.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

    </div>
  );
};

export default Premium;
