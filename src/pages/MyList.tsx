
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContentCard from '@/components/ContentCard';
import { getUserList, mockUser } from '@/services/mockData';

const MyList = () => {
  const [myList, setMyList] = useState<any[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  
  useEffect(() => {
    const checkAuth = () => {
      const authStatus = localStorage.getItem('isAuthenticated') === 'true';
      setIsAuthenticated(authStatus);
      
      if (!authStatus) {
        // Redirect to login if not authenticated
        navigate('/login');
        return;
      }
      
      // Fetch user's list
      const userList = getUserList();
      setMyList(userList);
      setIsLoading(false);
    };
    
    checkAuth();
  }, [navigate]);
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-netflux-black flex items-center justify-center">
        <div className="animate-pulse flex space-x-4">
          <div className="rounded-full bg-netflux-red h-12 w-12"></div>
          <div className="rounded-full bg-netflux-red h-12 w-12"></div>
          <div className="rounded-full bg-netflux-red h-12 w-12"></div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col min-h-screen bg-netflux-black">
      <Navbar />
      
      <main className="flex-grow pt-28 pb-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-8">Ma Liste</h1>
          
          {myList.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {myList.map(item => (
                <ContentCard
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  image={item.posterImage}
                  type={item.type}
                  isPremium={item.isPremium}
                  isAuthenticated={isAuthenticated}
                  inMyList={true}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center bg-netflux-dark/30 rounded-lg">
              <div className="inline-flex rounded-full bg-netflux-dark/50 p-6 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-8 w-8 text-netflux-gray">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
              </div>
              <h3 className="text-xl text-white mb-2">Votre liste est vide</h3>
              <p className="text-netflux-gray">
                Vous n'avez pas encore ajouté de contenu à votre liste.
              </p>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default MyList;
