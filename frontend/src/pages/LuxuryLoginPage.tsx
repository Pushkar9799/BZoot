import { useState, useEffect } from 'react';
import axios from 'axios';
import { showSuccess, showError } from "@/utils/toastService";

export default function LuxuryLoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOTP] = useState('');
  const [step, setStep] = useState('phone');
  const [isLoading, setIsLoading] = useState(false);

  // Handle OAuth callback
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const oauthStatus = urlParams.get('oauth');
    const sessionId = urlParams.get('sessionId');

    if (oauthStatus === 'success' && sessionId) {
      console.log("Google login successful!");
      setStep('success');
      setTimeout(() => {
        window.location.href = '/';
      }, 500);
    } else if (oauthStatus === 'failed' || oauthStatus === 'error') {
      console.log('Google authentication failed. Please try again.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleContinue = async () => {
    if (step === 'phone') {
      if (!phone) {
        console.log("Please enter your mobile number.");
        return;
      }
      try {
        setIsLoading(true);
        const res = await axios.post('https://api.bzoot.com/api/auth/login/otp', { phone });
        axios.defaults.withCredentials = true;
        const data = res.data;
        if (data.success) {
          console.log("OTP sent successfully!");
          setStep('otp');
        } else {
          console.log(data.message || 'Failed to send OTP');
        }
      } catch (err) {
        console.log('Error sending OTP. Please try again.');
      } finally {
        setIsLoading(false);
      }
    } else if (step === 'otp') {
      if (!otp || !phone) {
        console.log("Please enter the OTP.");
        return;
      }
      try {
        setIsLoading(true);
        const res = await fetch('https://api.bzoot.com/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, otp }),
          credentials: 'include',
        });
        const data = await res.json();
        console.log("OTP verification response:", data);
        if (res.ok && data.success) {
          console.log("OTP verified successfully!");
          setStep('success');
          setTimeout(() => {
            window.location.href = '/';
          }, 1500);
        } else {
          console.log(data.message || 'OTP verification failed');
        }
      } catch (err) {
        console.error(err);
        console.log('Error verifying OTP. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleGoogleAuth = () => {
    console.log("Redirecting to Google authentication...");
    window.location.href = 'https://api.bzoot.com/api/auth/google';
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-fashion-gold to-fashion-brown rounded-full blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-fashion-brown to-fashion-cream rounded-full blur-3xl opacity-30 animate-pulse delay-1000"></div>
      </div>

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-card/80 backdrop-blur-xl rounded-3xl shadow-large border border-card-foreground/20 p-8 transform transition-all duration-700 hover:shadow-glow">
          {/* Header */}
          <div className="text-center mb-8 animate-fadeIn">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-fashion-gold via-fashion-brown to-fashion-gold bg-clip-text text-transparent">
              Welcome Back
            </h1>
            <p className="text-muted-foreground mt-2 font-medium">Enter your details to continue</p>
          </div>

          {/* Phone Input */}
          {step === 'phone' && (
            <div className="mb-6 transition-all duration-700">
              <label className="block text-sm font-semibold text-foreground mb-3">Mobile Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-6 py-4 bg-muted border-2 border-border rounded-2xl text-foreground text-lg font-medium placeholder-muted-foreground focus:border-fashion-gold focus:bg-card focus:outline-none transition-all duration-300"
              />
            </div>
          )}

          {/* OTP Input */}
          {step === 'otp' && (
            <div className="mb-6 animate-fade-in">
              <div className="text-center mb-6 p-4 bg-muted rounded-2xl border border-border">
                <p className="text-fashion-gold font-semibold">OTP Sent!</p>
                <p className="text-muted-foreground text-sm">Check your mobile for verification code</p>
              </div>

              <label className="block text-sm font-semibold text-foreground mb-3">Enter OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOTP(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full px-6 py-4 bg-muted border-2 border-border rounded-2xl text-foreground text-lg font-medium text-center tracking-widest placeholder-muted-foreground focus:border-fashion-gold focus:bg-card focus:outline-none transition-all duration-300"
                maxLength={6}
              />
            </div>
          )}

          {/* Continue/Submit Button */}
          <button
            onClick={handleContinue}
            disabled={isLoading || (step === 'phone' && !phone) || (step === 'otp' && !otp)}
            className="w-full py-4 px-6 bg-gradient-to-r from-fashion-gold to-fashion-brown text-background font-bold rounded-2xl shadow-medium hover:from-fashion-brown hover:to-fashion-gold hover:shadow-glow transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Processing...' : step === 'otp' ? 'Submit' : 'Continue'}
          </button>

          {/* Google Auth */}
          <div className="my-6">
            <div className="relative flex justify-center text-sm text-muted-foreground">or</div>
            <button
              onClick={handleGoogleAuth}
              className="w-full mt-4 px-6 py-4 bg-card border-2 border-fashion-gold rounded-2xl flex items-center justify-center space-x-3 text-fashion-gold font-semibold hover:bg-fashion-gold hover:text-card hover:border-card transition-all duration-300"
            >
              Continue with Google
            </button>
          </div>

          {/* Signup link */}
          <div className="text-center mt-4">
            <p className="text-sm text-muted-foreground">
              Don’t have an account?{' '}
              <a href="/signup" className="text-fashion-gold font-semibold hover:underline">Sign up</a>
            </p>
          </div>

          {/* Success Overlay */}
          {step === 'success' && (
            <div className="fixed inset-0 bg-background/80 flex items-center justify-center z-50 animate-fadeIn">
              <div className="bg-card rounded-3xl p-8 text-center shadow-glow transform animate-scale-in">
                <h3 className="text-2xl font-bold text-foreground mb-2">Success!</h3>
                <p className="text-muted-foreground">Redirecting to your dashboard...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
