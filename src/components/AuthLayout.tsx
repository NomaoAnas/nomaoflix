import React from 'react';
import { Link } from 'react-router-dom';
import { Play, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.8Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.96-1.08 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56V6.61H1.28a12 12 0 0 0 0 10.78l4.01-3.11Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.14 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.11C6.23 6.88 8.88 4.75 12 4.75Z"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
    <path
      fill="#1877F2"
      d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c-3.01 0-5.46 2.46-5.46 5.5v2.6h2.8L15.4 15.56h-2.8v8.44C19.61 23.1 24 18.1 24 12.07Z"
    />
    <path
      fill="#1877F2"
      d="M16.67 15.56 17.2 12.07h-3.35V9.81c0-.95.47-1.89 1.96-1.89h1.53V4.95s-1.39-.24-2.71-.24c-2.77 0-4.58 1.68-4.58 4.71v2.65H6.85v3.49h3.2V24a12.1 12.1 0 0 0 3.8 0v-8.44h2.82Z"
    />
  </svg>
);

interface AuthFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  /** Élément affiché à droite du champ (bouton œil, coche de validation…) */
  trailing?: React.ReactNode;
  invalid?: boolean;
}

/** Champ à libellé flottant, partagé par la connexion et l'inscription. */
export const AuthField = ({
  id,
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  required = true,
  trailing,
  invalid = false,
}: AuthFieldProps) => (
  <div className="relative">
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoComplete={autoComplete}
      required={required}
      placeholder=" "
      className={cn(
        'peer h-14 w-full rounded-xl border bg-white/[0.04] px-4',
        'text-[15px] text-white transition-all duration-300 placeholder:text-transparent',
        'focus:bg-white/[0.07] focus:outline-none',
        trailing && 'pr-12',
        invalid
          ? 'border-flix-red/60 focus:border-flix-red'
          : 'border-white/10 focus:border-flix-red/60'
      )}
    />
    {/* Le libellé remonte sur la bordure et l'interrompt grâce à sa pastille de fond */}
    <label
      htmlFor={id}
      className={cn(
        'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 rounded px-1.5 text-[15px] text-white/35',
        'transition-all duration-200 ease-out-expo',
        'peer-focus:top-0 peer-focus:bg-flix-black peer-focus:text-[11px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-flix-red',
        'peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:bg-flix-black peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-wider peer-[:not(:placeholder-shown)]:text-white/45'
      )}
    >
      {label}
    </label>
    {trailing && (
      <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>
    )}
  </div>
);

interface AuthLayoutProps {
  mode: 'login' | 'register';
  title: string;
  subtitle: string;
  /** Image d'ambiance de la colonne de gauche */
  backdrop?: string;
  onSocialLogin: (provider: 'google' | 'facebook') => void;
  children: React.ReactNode;
}

const AuthLayout = ({
  mode,
  title,
  subtitle,
  backdrop = '/bg.webp',
  onSocialLogin,
  children,
}: AuthLayoutProps) => (
  <div className="flex min-h-screen bg-flix-black">
    {/* Colonne visuelle */}
    <aside className="relative hidden w-[44%] shrink-0 overflow-hidden lg:block xl:w-1/2">
      <img
        src={backdrop}
        alt=""
        className="absolute inset-0 h-full w-full scale-105 object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-flix-black/80 via-flix-black/55 to-flix-black" />
      <div className="absolute inset-0 bg-gradient-to-t from-flix-black via-transparent to-flix-black/50" />

      <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
        <Link to="/" className="group flex w-fit items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-flix-red-bright to-flix-red transition-transform duration-300 group-hover:scale-110">
            <Play className="h-4 w-4 fill-white text-white" />
          </span>
          <span className="font-display text-2xl font-extrabold tracking-tight text-white">
            NOMAO
            <span className="bg-gradient-to-r from-flix-red-bright to-flix-red bg-clip-text text-transparent">
              FLIX
            </span>
          </span>
        </Link>


        <span />
      </div>
    </aside>

    {/* Colonne formulaire */}
    <main className="relative flex flex-1 items-center justify-center px-5 py-14 sm:px-10">
      {/* Fond mobile — opaque au niveau du formulaire pour que les libellés découpent proprement la bordure */}
      <div className="absolute inset-0 lg:hidden">
        <img src={backdrop} alt="" className="h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-flix-black/60 via-flix-black to-flix-black" />
      </div>

      {/* Fermeture discrète */}
      <Link
        to="/"
        aria-label="Fermer et revenir à l'accueil"
        className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/40 backdrop-blur-md transition-all duration-300 hover:border-white/25 hover:bg-white/10 hover:text-white sm:right-8 sm:top-8"
      >
        <X className="h-4 w-4" />
      </Link>

      <div className="relative w-full max-w-[26rem]">
        {/* Logo mobile */}
        <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
          <span className="flex h-8 w-8 items-center justify-center rounded-[0.6rem] bg-gradient-to-br from-flix-red-bright to-flix-red">
            <Play className="h-3.5 w-3.5 fill-white text-white" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-white">
            NOMAO
            <span className="bg-gradient-to-r from-flix-red-bright to-flix-red bg-clip-text text-transparent">
              FLIX
            </span>
          </span>
        </Link>

        {/* Bascule connexion / inscription */}
        <div className="mb-7 flex gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-md">
          {[
            { to: '/login', label: 'Connexion', value: 'login' },
            { to: '/register', label: 'Inscription', value: 'register' },
          ].map((item) => (
            <Link
              key={item.value}
              to={item.to}
              className={cn(
                'flex-1 rounded-full py-2.5 text-center text-[13px] font-semibold transition-all duration-300',
                mode === item.value
                  ? 'bg-white text-flix-black shadow-lg'
                  : 'text-white/45 hover:text-white'
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <h1 className="mb-2 font-display text-[1.75rem] font-black leading-tight tracking-tight text-white sm:text-[2rem]">
          {title}
        </h1>
        <p className="mb-7 text-[14px] leading-relaxed text-white/40">{subtitle}</p>

        {/* Connexion sociale */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onSocialLogin('google')}
            className="flex items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] py-3 text-[13px] font-semibold text-white transition-all duration-300 hover:border-white/25 hover:bg-white/[0.09] active:scale-[0.98]"
          >
            <GoogleIcon />
            Google
          </button>
          <button
            type="button"
            onClick={() => onSocialLogin('facebook')}
            className="flex items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] py-3 text-[13px] font-semibold text-white transition-all duration-300 hover:border-white/25 hover:bg-white/[0.09] active:scale-[0.98]"
          >
            <FacebookIcon />
            Facebook
          </button>
        </div>

        <div className="my-7 flex items-center gap-4">
          <span className="h-px flex-1 bg-white/[0.09]" />
          <span className="text-[11px] uppercase tracking-[0.18em] text-white/25">
            ou par e-mail
          </span>
          <span className="h-px flex-1 bg-white/[0.09]" />
        </div>

        {children}
      </div>
    </main>
  </div>
);

export default AuthLayout;
