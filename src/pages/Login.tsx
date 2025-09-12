
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call for authentication
    setTimeout(() => {
      // For demo purposes, allow any credentials
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('isPremium', 'false');
      localStorage.setItem('userName', email.split('@')[0]); // Use email prefix as name if no name provided
      localStorage.setItem('userEmail', email);
      
      toast({
        title: "Connexion réussie",
        description: "Bienvenue sur nomaoflix !",
      });
      
      setIsLoading(false);
      navigate('/');
    }, 1500);
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-netflux-black p-4">
      <div className="absolute inset-0 overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1603190287605-e6ade32fa852?auto=format&fit=crop&w=1920&q=80" 
          alt="Background" 
          className="w-full h-full object-cover object-center opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-netflux-black via-netflux-black/90 to-netflux-black/80" />
      </div>
      
      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="text-netflux-red font-bold text-4xl">
            NOMAOFLIX
          </Link>
        </div>
        
        <div className="bg-black/80 backdrop-blur-sm rounded-lg shadow-xl shadow-black/30 p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Se connecter</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm text-netflux-gray">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-netflux-dark/80 border-netflux-dark text-white"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm text-netflux-gray">
                Mot de passe
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-netflux-dark/80 border-netflux-dark text-white"
                required
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 rounded border-netflux-dark bg-netflux-dark text-netflux-red focus:ring-netflux-red"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-netflux-gray">
                  Se souvenir de moi
                </label>
              </div>
              <a href="/forgot-password" className="text-sm text-netflux-red hover:text-netflux-red/90">
                Mot de passe oublié ?
              </a>
            </div>
            
            <Button
              type="submit"
              className="w-full bg-netflux-red hover:bg-netflux-red/90 text-white"
              disabled={isLoading}
            >
              {isLoading ? 'Connexion en cours...' : 'Se connecter'}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-netflux-gray">
              Pas encore de compte ?{' '}
              <Link to="/register" className="text-netflux-red hover:text-netflux-red/90">
                S'inscrire
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
