import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout, { AuthField } from '@/components/AuthLayout';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();

  /** Connexion simulée — à remplacer par un appel API réel. */
  const signIn = (name: string, mail: string) => {
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('isPremium', 'false');
    localStorage.setItem('userName', name);
    localStorage.setItem('userEmail', mail);
    navigate('/');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      toast({ title: 'Connexion réussie', description: 'Bon retour sur NomaoFlix !' });
      setIsLoading(false);
      signIn(email.split('@')[0], email);
    }, 1000);
  };

  const handleSocialLogin = (provider: 'google' | 'facebook') => {
    const label = provider === 'google' ? 'Google' : 'Facebook';
    toast({ title: `Connexion via ${label}`, description: 'Vous êtes connecté à NomaoFlix.' });
    signIn(`Utilisateur ${label}`, `compte.${provider}@nomaoflix.app`);
  };

  return (
    <AuthLayout
      mode="login"
      title="Content de vous revoir"
      subtitle="Reprenez là où vous vous étiez arrêté."
      backdrop="/bg.webp"
      onSocialLogin={handleSocialLogin}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <AuthField
          id="email"
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />

        <AuthField
          id="password"
          label="Mot de passe"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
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

        <div className="flex items-center justify-between pt-1.5">
          <label className="flex cursor-pointer select-none items-center gap-2.5 text-[13px] text-white/45">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-white/20 bg-white/5 accent-flix-red"
            />
            Rester connecté
          </label>
          <Link to="/login" className="text-[13px] text-white/45 transition-colors hover:text-flix-red">
            Mot de passe oublié ?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-red mt-5 w-full py-3.5 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Connexion...
            </>
          ) : (
            <>
              Se connecter
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
