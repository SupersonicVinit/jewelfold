
import React, { useState, useEffect } from 'react';
import { Login } from '@/components/auth/Login';
import { Signup } from '@/components/auth/Signup';
import { PasswordReset } from '@/components/auth/PasswordReset';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

type AuthMode = 'login' | 'signup' | 'reset';

const Auth: React.FC = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !loading) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  const renderAuthComponent = () => {
    switch (authMode) {
      case 'login':
        return <Login onSwitchMode={setAuthMode} />;
      case 'signup':
        return <Signup onSwitchMode={setAuthMode} />;
      case 'reset':
        return <PasswordReset onSwitchMode={setAuthMode} />;
      default:
        return <Login onSwitchMode={setAuthMode} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
        {renderAuthComponent()}
      </div>
    </div>
  );
};

export default Auth;
