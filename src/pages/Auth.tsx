
import React from 'react';
import LoginForm from '@/components/auth/LoginForm';

const Auth: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-immomali-blue flex items-center">
          <span className="text-immomali-gold">IMMO</span>MALI
        </h1>
        <p className="text-gray-500 text-center mt-1">Solution Digitale pour la Gestion d'Agence Immobilière</p>
      </div>
      <LoginForm />
    </div>
  );
};

export default Auth;
