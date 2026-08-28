import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Check, Download, Play, Sparkles, Crown, ArrowRight, Mail } from 'lucide-react';

const features = [
  {
    icon: Play,
    title: 'Streaming illimité',
    description: 'Tout le catalogue Premium, sans aucune restriction.',
  },
  {
    icon: Download,
    title: 'Téléchargements',
    description: 'Emportez vos titres favoris et regardez-les hors-ligne.',
  },
  {
    icon: Sparkles,
    title: 'Qualité maximale',
    description: '4K Ultra HD, HDR et audio Dolby Atmos®.',
  },
];

const CheckoutSuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    const isPremium = localStorage.getItem('isPremium') === 'true';
    if (!isAuthenticated || !isPremium) navigate('/premium');
  }, [navigate]);

  const plan = localStorage.getItem('subscriptionPlan');
  const subscriptionDate = localStorage.getItem('subscriptionDate');
  const paymentMethod = localStorage.getItem('paymentMethod');

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 pb-20 pt-28 lg:pt-32">
        <div className="shell max-w-4xl">
          {/* Confirmation */}
          <div className="relative mb-6 overflow-hidden rounded-3xl border border-white/[0.07] bg-flix-surface p-8 text-center sm:p-12">
            <div className="aurora" />

            <div className="relative">
              <span className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-flix-mint/15 text-flix-mint ring-1 ring-flix-mint/30">
                <Check className="h-9 w-9" strokeWidth={2.5} />
              </span>

              <div className="mb-5 flex justify-center">
                <span className="badge-premium">
                  <Crown className="h-3 w-3" />
                  Premium activé
                </span>
              </div>

              <h1 className="mb-4 font-display text-3xl font-black tracking-tight text-white sm:text-5xl">
                Tout est prêt.
              </h1>
              <p className="mx-auto mb-10 max-w-md text-[15px] leading-relaxed text-white/45">
                Votre abonnement est actif immédiatement. Le catalogue complet vous attend.
              </p>

              {/* Détails */}
              <dl className="mx-auto mb-10 grid max-w-2xl gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 text-left sm:grid-cols-3">
                <div>
                  <dt className="mb-1 text-[11px] uppercase tracking-wider text-white/35">
                    Formule
                  </dt>
                  <dd className="text-sm font-semibold text-white">
                    {plan === 'yearly' ? 'Premium Annuel' : 'Premium Mensuel'}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-[11px] uppercase tracking-wider text-white/35">
                    Activé le
                  </dt>
                  <dd className="text-sm font-semibold text-white">
                    {subscriptionDate
                      ? new Date(subscriptionDate).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-[11px] uppercase tracking-wider text-white/35">
                    Paiement
                  </dt>
                  <dd className="text-sm font-semibold text-white">
                    {paymentMethod || 'Carte bancaire'}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/" className="btn-red">
                  <Play className="h-4 w-4 fill-current" />
                  Commencer à regarder
                </Link>
                <Link to="/profile" className="btn-ghost-glass">
                  Gérer mon abonnement
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <p className="mt-7 flex items-center justify-center gap-1.5 text-[12px] text-white/30">
                <Mail className="h-3.5 w-3.5" />
                Un e-mail de confirmation vous a été envoyé.
              </p>
            </div>
          </div>

          {/* Avantages débloqués */}
          <div className="stagger grid gap-4 sm:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="surface surface-hover group p-6">
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-flix-red transition-colors duration-300 group-hover:border-flix-red/40 group-hover:bg-flix-red/10">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mb-1.5 text-[15px] font-semibold text-white">{title}</h3>
                <p className="text-[13px] leading-relaxed text-white/40">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

    </div>
  );
};

export default CheckoutSuccess;
