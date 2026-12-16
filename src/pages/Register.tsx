import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout, { AuthField } from '@/components/AuthLayout';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, Loader2, ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const MIN_PASSWORD_LENGTH = 8;

/**
 * Score de robustesse du mot de passe, de 0 à 4.
 * Un mot de passe trop court vaut toujours 0, quels que soient les caractères utilisés.
 */
const getPasswordScore = (value: string) => {
  if (value.length < MIN_PASSWORD_LENGTH) return 0;
  let score = 1;
  if (/[A-Z]/.test(value)) score += 1;
  if (/[0-9]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return score;
};

const STRENGTH = [
  { label: 'Trop court', color: 'bg-white/15' },
  { label: 'Faible', color: 'bg-flix-red' },
  { label: 'Moyen', color: 'bg-orange-400' },
  { label: 'Bon', color: 'bg-flix-gold' },
  { label: 'Excellent', color: 'bg-flix-mint' },
];

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const submitTimer = useRef<ReturnType<typeof setTimeout>>();

  // Annule l'inscription simulée si l'utilisateur quitte la page avant la fin
  useEffect(() => () => clearTimeout(submitTimer.current), []);

  const score = useMemo(() => getPasswordScore(password), [password]);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  /** Inscription simulée — à remplacer par un appel API réel. */
  const createAccount = (accountName: string, accountEmail: string) => {
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('isPremium', 'false');
    localStorage.setItem('userName', accountName);
    localStorage.setItem('userEmail', accountEmail);
    navigate('/');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      toast({
        title: 'Nom manquant',
        description: 'Veuillez indiquer votre nom.',
        variant: 'destructive',
      });
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      toast({
        title: 'Mot de passe trop court',
        description: `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`,
        variant: 'destructive',
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: 'Mots de passe différents',
        description: 'Les deux mots de passe saisis ne correspondent pas.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    submitTimer.current = setTimeout(() => {
      toast({ title: 'Bienvenue !', description: 'Votre compte a été créé avec succès.' });
      setIsLoading(false);
      createAccount(trimmedName, trimmedEmail);
    }, 1000);
  };

  const handleSocialLogin = (provider: 'google' | 'facebook') => {
    const label = provider === 'google' ? 'Google' : 'Facebook';
    toast({ title: `Inscription via ${label}`, description: 'Votre compte a été créé.' });
    createAccount(`Utilisateur ${label}`, `compte.${provider}@nomaoflix.app`);
  };

  return (
    <AuthLayout
      mode="register"
      title="Créer votre compte"
      subtitle="Quelques secondes suffisent. Aucune carte bancaire requise."
      backdrop="/bg.jpg"
      onSocialLogin={handleSocialLogin}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <AuthField id="name" label="Nom" autoComplete="name" value={name} onChange={setName} />

        <AuthField
          id="email"
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />

        <div>
          <AuthField
            id="password"
            label="Mot de passe"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/35 transition-colors hover:bg-white/10 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          {password && (
            <div className="mt-2.5 flex items-center gap-3 px-1">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={cn(
                      'h-1 flex-1 rounded-full transition-colors duration-300',
                      index < score ? STRENGTH[score].color : 'bg-white/10'
                    )}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-[11px] text-white/40">
                {STRENGTH[score].label}
              </span>
            </div>
          )}
        </div>

        <div>
          <AuthField
            id="confirm"
            label="Confirmer le mot de passe"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            invalid={Boolean(confirmPassword) && !passwordsMatch}
            trailing={
              passwordsMatch ? (
                <span className="flex h-9 w-9 items-center justify-center">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-flix-mint/20 text-flix-mint">
                    <Check className="h-3 w-3" />
                  </span>
                </span>
              ) : undefined
            }
          />
          {confirmPassword && !passwordsMatch && (
            <p className="mt-2 px-1 text-[11px] text-flix-red">
              Les mots de passe ne correspondent pas.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-red mt-5 w-full py-3.5 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Création du compte...
            </>
          ) : (
            <>
              Créer mon compte
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <p className="pt-1 text-center text-[11px] leading-relaxed text-white/30">
          En créant un compte, vous acceptez nos conditions d'utilisation et notre politique de
          confidentialité.
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;
