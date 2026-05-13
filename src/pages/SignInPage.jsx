import React, { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import AuthLayout from "../components/AuthLayout";
import AuthForm from "../components/AuthForm";

const SignInPage = () => {
  const { isAuthenticated, user } = useAuthStore();
  const [isSignUp, setIsSignUp] = useState(false);
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/organization", { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/organization"}
        replace
      />
    );
  }

  return (
    <AuthLayout isSignUp={isSignUp} onToggleMode={() => setIsSignUp(!isSignUp)}>
      <AuthForm
        isSignUp={isSignUp}
        onToggleMode={() => setIsSignUp(!isSignUp)}
      />
    </AuthLayout>
  );
};

export default SignInPage;

