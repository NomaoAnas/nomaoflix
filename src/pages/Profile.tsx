import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  User,
  Crown,
  CreditCard,
  Settings,
  LogOut,
  Bookmark,
  Star,
  Calendar,
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { mockUser, updateUserPreferences } from '@/services/mockData';
import { cn } from '@/lib/utils';

const LANGUAGES = ['Français', 'English', 'Español', 'Deutsch'];

const tabTriggerClass =
  'flex-1 rounded-full px-4 py-2.5 text-[13px] font-medium text-white/50 transition-all duration-300 data-[state=active]:bg-white data-[state=active]:text-flix-black sm:flex-none sm:px-6';

const Profile = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [isReady, setIsReady] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [profile, setProfile] = useState({ name: 'Utilisateur', email: '' });
  const [listCount, setListCount] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);
  const [preferences, setPreferences] = useState(mockUser.preferences);

  useEffect(() => {
    if (localStorage.getItem('isAuthenticated') !== 'true') {
      toast({
        title: 'Accès restreint',
        description: 'Connectez-vous pour accéder à votre profil.',
        variant: 'destructive',
      });
      navigate('/login');
      return;
    }

    setIsPremium(localStorage.getItem('isPremium') === 'true');
    setProfile({
      name: localStorage.getItem('userName') || 'Utilisateur',
      email: localStorage.getItem('userEmail') || '',
    });
    setListCount(JSON.parse(localStorage.getItem('userList') || '[]').length);
    setRatingCount(Object.keys(JSON.parse(localStorage.getItem('userRatings') || '{}')).length);
    setPreferences(mockUser.preferences);
    setIsReady(true);
  }, [navigate, toast]);

  const handleLogout = () => {
    ['isAuthenticated', 'isPremium', 'userName', 'userEmail', 'subscriptionPlan', 'subscriptionDate', 'paymentMethod'].forEach(
      (key) => localStorage.removeItem(key)
    );
    toast({ title: 'Déconnexion', description: 'À bientôt sur NomaoFlix.' });
    navigate('/');
  };

  const handleSavePreferences = () => {
    updateUserPreferences(preferences);
    toast({ title: 'Préférences enregistrées', description: 'Vos réglages ont été mis à jour.' });
  };

  const handleCancelSubscription = () => {
    localStorage.setItem('isPremium', 'false');
    ['subscriptionPlan', 'subscriptionDate', 'paymentMethod'].forEach((key) =>
      localStorage.removeItem(key)
    );
    setIsPremium(false);
    toast({
      title: 'Abonnement annulé',
      description: "Vous gardez l'accès Premium jusqu'à la fin de la période en cours.",
    });
  };

  if (!isReady) return null;

  const plan = localStorage.getItem('subscriptionPlan');
  const subscriptionDate = localStorage.getItem('subscriptionDate');
  const paymentMethod = localStorage.getItem('paymentMethod');
  const initials = profile.name.slice(0, 2).toUpperCase();

  const stats = [
    { icon: Bookmark, label: 'Dans ma liste', value: listCount },
    { icon: Star, label: 'Titres notés', value: ratingCount },
    { icon: Crown, label: 'Formule', value: isPremium ? 'Premium' : 'Gratuite' },
  ];

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 pb-20 pt-28 lg:pt-32">
        <div className="shell max-w-5xl">
          {/* En-tête de profil */}
          <div className="relative mb-8 overflow-hidden rounded-3xl border border-white/[0.07] bg-flix-surface p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-flix-red/15 blur-[90px]" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-flix-red to-flix-red/60 font-display text-2xl font-black text-white sm:h-24 sm:w-24 sm:text-3xl">
                  {initials}
                </div>
                {isPremium && (
                  <span className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-flix-gold text-flix-black ring-4 ring-flix-surface">
                    <Crown className="h-4 w-4" />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="mb-1 truncate font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {profile.name}
                </h1>
                <p className="mb-4 truncate text-sm text-white/40">{profile.email}</p>

                <div className="flex flex-wrap items-center gap-2">
                  {isPremium ? (
                    <span className="badge-premium">
                      <Crown className="h-2.5 w-2.5" />
                      Abonné Premium
                    </span>
                  ) : (
                    <>
                      <span className="badge-soft">Formule gratuite</span>
                      <Link
                        to="/premium"
                        className="inline-flex items-center gap-1.5 rounded-full border border-flix-gold/30 bg-flix-gold/10 px-3 py-1 text-[11px] font-semibold text-flix-gold transition-colors hover:bg-flix-gold/20"
                      >
                        <Crown className="h-3 w-3" />
                        Passer au Premium
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-[13px] font-medium text-white/50 transition-all duration-300 hover:border-flix-red/40 hover:bg-flix-red/10 hover:text-white sm:self-start"
              >
                <LogOut className="h-3.5 w-3.5" />
                Déconnexion
              </button>
            </div>

            {/* Statistiques */}
            <div className="relative mt-7 grid gap-3 border-t border-white/[0.07] pt-6 sm:grid-cols-3">
              {stats.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-flix-red">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold leading-none text-white">{value}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-white/35">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Onglets */}
          <Tabs defaultValue="preferences">
            <TabsList className="mb-6 h-auto w-full justify-start gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-md sm:w-fit">
              <TabsTrigger value="preferences" className={tabTriggerClass}>
                <Settings className="mr-2 h-3.5 w-3.5" />
                Préférences
              </TabsTrigger>
              <TabsTrigger value="subscription" className={tabTriggerClass}>
                <CreditCard className="mr-2 h-3.5 w-3.5" />
                Abonnement
              </TabsTrigger>
              <TabsTrigger value="account" className={tabTriggerClass}>
                <User className="mr-2 h-3.5 w-3.5" />
                Compte
              </TabsTrigger>
            </TabsList>

            {/* --- Préférences --- */}
            <TabsContent value="preferences" className="mt-0 focus-visible:outline-none">
              <div className="surface p-6 sm:p-8">
                <h2 className="mb-1 font-display text-lg font-bold text-white">
                  Préférences de lecture
                </h2>
                <p className="mb-7 text-[13px] text-white/40">
                  Ces réglages s'appliquent à tous vos appareils.
                </p>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-4 border-b border-white/[0.05] py-4">
                    <div>
                      <p className="text-sm font-medium text-white">Langue de l'interface</p>
                      <p className="mt-0.5 text-[12px] text-white/35">
                        Langue par défaut des menus et des sous-titres
                      </p>
                    </div>
                    <Select
                      value={preferences.language}
                      onValueChange={(value) =>
                        setPreferences((current) => ({ ...current, language: value }))
                      }
                    >
                      <SelectTrigger className="h-10 w-40 rounded-full border-white/10 bg-white/[0.04] px-4 text-[13px] text-white/80 focus:ring-0 focus:ring-offset-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="border-white/10 bg-flix-surface">
                        {LANGUAGES.map((language) => (
                          <SelectItem key={language} value={language}>
                            {language}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {[
                    {
                      key: 'subtitlesEnabled' as const,
                      title: 'Sous-titres activés',
                      description: 'Afficher les sous-titres dès le lancement d\'une vidéo',
                    },
                    {
                      key: 'autoplay' as const,
                      title: 'Lecture automatique',
                      description: 'Enchaîner automatiquement sur l\'épisode suivant',
                    },
                    {
                      key: 'notifications' as const,
                      title: 'Notifications',
                      description: 'Être averti des nouveautés et des sorties suivies',
                    },
                  ].map((option) => (
                    <div
                      key={option.key}
                      className="flex items-center justify-between gap-4 border-b border-white/[0.05] py-4 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{option.title}</p>
                        <p className="mt-0.5 text-[12px] text-white/35">{option.description}</p>
                      </div>
                      <Switch
                        checked={preferences[option.key]}
                        onCheckedChange={(checked) =>
                          setPreferences((current) => ({ ...current, [option.key]: checked }))
                        }
                        className="data-[state=checked]:bg-flix-red"
                      />
                    </div>
                  ))}
                </div>

                <button type="button" onClick={handleSavePreferences} className="btn-red mt-8">
                  <Check className="h-4 w-4" />
                  Enregistrer les préférences
                </button>
              </div>
            </TabsContent>

            {/* --- Abonnement --- */}
            <TabsContent value="subscription" className="mt-0 focus-visible:outline-none">
              {isPremium ? (
                <div className="space-y-5">
                  <div className="relative overflow-hidden rounded-2xl border border-flix-gold/20 bg-gradient-to-br from-flix-gold/[0.08] to-flix-surface p-6 sm:p-8">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-flix-gold/20 text-flix-gold">
                          <Crown className="h-5 w-5" />
                        </span>
                        <div>
                          <h2 className="font-display text-lg font-bold text-white">
                            NomaoFlix Premium
                          </h2>
                          <p className="text-[13px] text-white/40">
                            {plan === 'yearly' ? 'Formule annuelle' : 'Formule mensuelle'}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-flix-mint/15 px-3 py-1 text-[11px] font-semibold text-flix-mint">
                        <span className="h-1.5 w-1.5 rounded-full bg-flix-mint" />
                        Actif
                      </span>
                    </div>

                    <dl className="grid gap-4 border-t border-white/[0.07] pt-6 sm:grid-cols-3">
                      <div>
                        <dt className="mb-1 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-white/35">
                          <Calendar className="h-3 w-3" />
                          Souscrit le
                        </dt>
                        <dd className="text-sm font-medium text-white">
                          {subscriptionDate
                            ? new Date(subscriptionDate).toLocaleDateString('fr-FR')
                            : '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="mb-1 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-white/35">
                          <CreditCard className="h-3 w-3" />
                          Paiement
                        </dt>
                        <dd className="text-sm font-medium text-white">{paymentMethod || 'Carte bancaire'}</dd>
                      </div>
                      <div>
                        <dt className="mb-1 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-white/35">
                          <ShieldCheck className="h-3 w-3" />
                          Montant
                        </dt>
                        <dd className="text-sm font-medium text-white">
                          {plan === 'yearly' ? '99,99 € / an' : '9,99 € / mois'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="surface flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-flix-red/15 text-flix-red">
                        <AlertTriangle className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-medium text-white">Annuler l'abonnement</p>
                        <p className="mt-0.5 max-w-md text-[12px] text-white/40">
                          Vous conservez l'accès Premium jusqu'à la fin de la période déjà payée.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCancelSubscription}
                      className="shrink-0 rounded-full border border-flix-red/40 px-5 py-2.5 text-[13px] font-medium text-flix-red transition-colors hover:bg-flix-red/10"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div className="surface relative overflow-hidden p-6 sm:p-10">
                  <div className="aurora" />
                  <div className="relative max-w-lg">
                    <span className="badge-premium mb-5">
                      <Crown className="h-3 w-3" />
                      Premium
                    </span>
                    <h2 className="mb-3 font-display text-2xl font-black text-white">
                      Vous utilisez la formule gratuite
                    </h2>
                    <p className="mb-7 text-[14px] leading-relaxed text-white/45">
                      Passez au Premium pour débloquer le catalogue exclusif, la 4K, les
                      téléchargements hors-ligne et une expérience sans publicité.
                    </p>
                    <Link to="/premium" className="btn-red">
                      Découvrir les formules
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* --- Compte --- */}
            <TabsContent value="account" className="mt-0 focus-visible:outline-none">
              <div className="surface p-6 sm:p-8">
                <h2 className="mb-1 font-display text-lg font-bold text-white">
                  Informations du compte
                </h2>
                <p className="mb-7 text-[13px] text-white/40">
                  Ces informations restent privées et ne sont jamais partagées.
                </p>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-white/60">Nom</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) =>
                        setProfile((current) => ({ ...current, name: e.target.value }))
                      }
                      className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white transition-colors focus:border-flix-red/50 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-white/60">Adresse e-mail</label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile((current) => ({ ...current, email: e.target.value }))
                      }
                      className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white transition-colors focus:border-flix-red/50 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('userName', profile.name);
                    localStorage.setItem('userEmail', profile.email);
                    toast({
                      title: 'Compte mis à jour',
                      description: 'Vos informations ont été enregistrées.',
                    });
                  }}
                  className="btn-red mt-8"
                >
                  <Check className="h-4 w-4" />
                  Enregistrer
                </button>

                <div className="mt-8 flex flex-col justify-between gap-4 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-medium text-white">Se déconnecter</p>
                    <p className="mt-0.5 text-[12px] text-white/40">
                      Vous devrez saisir vos identifiants à la prochaine visite.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={cn(
                      'shrink-0 rounded-full border border-white/15 px-5 py-2.5 text-[13px] font-medium text-white/70',
                      'transition-colors hover:border-flix-red/40 hover:bg-flix-red/10 hover:text-white'
                    )}
                  >
                    Déconnexion
                  </button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

    </div>
  );
};

export default Profile;
