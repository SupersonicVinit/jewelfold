
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

interface LoginProps {
  onSwitchMode: (mode: 'login' | 'signup' | 'reset') => void;
}

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const Login: React.FC<LoginProps> = ({ onSwitchMode }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isResendingConfirmation, setIsResendingConfirmation] = useState(false);
  const [emailNotConfirmed, setEmailNotConfirmed] = useState(false);
  const [currentEmail, setCurrentEmail] = useState('');
  const { toast } = useToast();
  const navigate = useNavigate();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const resendConfirmationEmail = async () => {
    if (!currentEmail) return;
    
    setIsResendingConfirmation(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: currentEmail,
      });

      if (error) throw error;

      toast({
        title: 'Confirmation Email Sent',
        description: 'Please check your email for the confirmation link.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to resend confirmation email',
        variant: 'destructive',
      });
    } finally {
      setIsResendingConfirmation(false);
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setEmailNotConfirmed(false);
    setCurrentEmail(data.email);
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          setEmailNotConfirmed(true);
          throw new Error('Email not confirmed. Please check your inbox for the confirmation email or click "Resend" below.');
        }
        throw error;
      }

      toast({
        title: 'Successfully logged in!',
        description: 'Welcome back to GemVault.',
      });
      
      navigate('/');
    } catch (error: any) {
      toast({
        title: 'Login Error',
        description: error.message || 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-center mb-6">Login to GemVault</h2>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="you@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </Form>
      
      {emailNotConfirmed && (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm text-yellow-800 mb-2">
            Your email has not been confirmed yet. Please check your inbox for the confirmation email.
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={resendConfirmationEmail} 
            disabled={isResendingConfirmation}
            className="w-full"
          >
            {isResendingConfirmation ? 'Sending...' : 'Resend Confirmation Email'}
          </Button>
        </div>
      )}

      <div className="mt-4 text-center text-sm">
        <button 
          onClick={() => onSwitchMode('reset')} 
          className="text-primary hover:underline"
        >
          Forgot password?
        </button>
        <p className="mt-2">
          Don't have an account?{' '}
          <button 
            onClick={() => onSwitchMode('signup')} 
            className="text-primary hover:underline"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
};
