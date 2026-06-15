import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast({
        title: "Erreur",
        description: "Les mots de passe ne correspondent pas",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    // Simulate API call for registration
    setTimeout(() => {
      // For demo purposes, automatically log in after registration
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('isPremium', 'false');
      localStorage.setItem('userName', name);
      localStorage.setItem('userEmail', email);
      
      toast({
        title: "Inscription réussie",
        description: "Votre compte a été créé avec succès !",
      });
      
      setIsLoading(false);
      navigate('/');
    }, 1500);
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-netflux-black p-4">
      <div className="absolute inset-0 overflow-hidden">
        <img 
          src="/bg.jpg" 
          alt="Background" 
          className="w-full h-full object-cover object-center opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-netflux-black via-netflux-black/90 to-netflux-black/80" />
      </div>
      
      <div className="relative w-full max-w-lg">
        <div className="mb-8 text-center">
          <Link to="/" className="text-netflux-red font-bold text-4xl">
            NOMAOFLIX
          </Link>
        </div>
        
        <div className="bg-black/80 backdrop-blur-sm rounded-lg shadow-xl shadow-black/30 p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Créer un compte</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm text-netflux-gray">
                Nom
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Votre nom"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-netflux-dark/80 border-netflux-dark text-white"
                required
              />
            </div>
            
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
            
            <div className="space-y-2">
              <label htmlFor="confirm-password" className="text-sm text-netflux-gray">
                Confirmer le mot de passe
              </label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-netflux-dark/80 border-netflux-dark text-white"
                required
              />
            </div>
            
            <Button
              type="submit"
              className="w-full bg-netflux-red hover:bg-netflux-red/90 text-white"
              disabled={isLoading}
            >
              {isLoading ? "Inscription en cours..." : "S'inscrire"}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-netflux-gray">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-netflux-red hover:text-netflux-red/90">
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;