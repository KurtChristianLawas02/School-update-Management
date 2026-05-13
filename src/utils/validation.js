export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  const minLength = password.length >= 12;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  
  return minLength && hasUpper && hasLower && hasNumber && hasSpecial;
};

export const validateForm = (formData, isSignUp = false) => {
  const errors = {};

  if (isSignUp && !formData.username?.trim()) {
    errors.username = "Username is required";
  }

  if (!formData.email.trim()) {
    errors.email = isSignUp ? "Email is required" : "Email or username is required";
  } else if (isSignUp && !validateEmail(formData.email)) {
    errors.email = "Email is invalid";
  } else if (!isSignUp && formData.email.includes("@") && !validateEmail(formData.email)) {
    errors.email = "Enter a valid email address";
  }

  if (!formData.password) {
    errors.password = "Password is required";
  } else if (isSignUp && !validatePassword(formData.password)) {
    errors.password = "Password must meet all complexity requirements";
  }

  if (isSignUp) {
    if (!formData.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
  }

  return errors;
};

export const hasErrors = (errors) => {
  return Object.values(errors).some((error) => error.length > 0);
};

