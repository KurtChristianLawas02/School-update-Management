import React from "react";
import logo from "../assets/ceclogo.jpg";

const AuthLayout = ({ children, isSignUp }) => {
  return (
    <div className="min-h-dvh bg-gray-100 flex items-center justify-center p-2 sm:p-4 overflow-x-hidden">
      <div className="w-full max-w-5xl bg-white rounded-lg shadow-xl overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Left Panel */}
          <div className="bg-blue-500 text-white p-5 sm:p-8 lg:p-12 lg:w-1/2 flex flex-col justify-center items-center text-center order-2 lg:order-1">
            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-3 sm:mb-6 leading-tight">
              Welcome to Student News and Events Immediate Access Using
              Web-Based System at Cebu Eastern College
            </h1>
            <p className="text-base sm:text-lg mb-6 sm:mb-8 leading-relaxed">
              The web-based system developed for Cebu Eastern College to serve
              as its official announcement platform.
            </p>

          </div>

          {/* Right Panel - Form */}
          <div className="p-5 sm:p-8 lg:p-12 lg:w-1/2 order-1 lg:order-2 min-w-0">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl text-center font-bold mb-4 sm:mb-8 text-gray-900">
              {isSignUp ? "Sign-up" : "Log-in"}
            </h2>

            {children}

            <div className="text-center mt-6">
              <div className="flex justify-center space-x-4">
                <img
                  src={logo}
                  alt="App Logo"
                  className="w-12 h-12 sm:w-16 sm:h-16"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
