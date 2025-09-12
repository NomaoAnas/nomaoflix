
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
  const [isPremium, setIsPremium] = useState(false);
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
      localStorage.setItem('isPremium', isPremium ? 'true' : 'false');
      localStorage.setItem('userName', name);
      localStorage.setItem('userEmail', email);
      
      toast({
        title: "Inscription réussie",
        description: isPremium 
          ? "Votre compte premium a été créé avec succès !" 
          : "Votre compte a été créé avec succès !",
      });
      
      setIsLoading(false);
      navigate('/');
    }, 1500);
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-netflux-black p-4">
      <div className="absolute inset-0 overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=1920&q=80" 
          alt="Background" 
          className="w-full h-full object-cover object-center opacity-20"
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
            
            <div className="relative">
              <div className="flex items-center justify-between border border-netflux-red/30 hover:border-netflux-red/60 rounded-md p-4 transition-colors cursor-pointer" onClick={() => setIsPremium(!isPremium)}>
                <div className="flex-1">
                  <h3 className="text-white font-medium">Abonnement Premium</h3>
                  <p className="text-sm text-netflux-gray mt-1">
                    Accédez à tout notre contenu sans limitations
                  </p>
                </div>
                
                <div className="ml-4">
                  <div className={`w-12 h-6 rounded-full p-1 ${
                    isPremium ? 'bg-netflux-red' : 'bg-netflux-gray/30'
                  } transition-colors duration-200`}>
                    <div className={`bg-white h-4 w-4 rounded-full shadow-md transform transition-transform duration-200 ${
                      isPremium ? 'translate-x-6' : 'translate-x-0'
                    }`} />
                  </div>
                </div>
              </div>
              
              {isPremium && (
                <div className="mt-3 bg-netflux-dark/60 rounded-md p-3 text-sm">
                  <div className="flex justify-between mb-2">
                    <span className="text-netflux-gray">Prix mensuel:</span>
                    <span className="text-white font-medium">9,99 €/mois</span>
                  </div>
                  <div className="text-netflux-gray text-xs">
                    Annulable à tout moment. Accès à tout le contenu premium.
                  </div>
                </div>
              )}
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
