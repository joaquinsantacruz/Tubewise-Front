import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { login_with_google } from "../../services/google.service";
import CircularLoader from "../../components/atoms/Loaders/CircularLoader";

const GoogleCallback: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code: string = params.get("code") || "";

    if (!code) {
      navigate("/login");
      return;
    }

    if (sessionStorage.getItem("google-code-used") === code) return;

    sessionStorage.setItem("google-code-used", code);

    login_with_google(code)
      .then(() => navigate("/"))
      .catch(() => {
        setError("Failed to connect with Google. Please try again.");
        setIsLoading(false);
      });
  }, [navigate]);

  const handleGoBack = () => navigate("/login");

  return (
    <section className="bg-[#4587FF] inter h-screen flex items-center justify-center relative">
      {/* Background */}
      <div className="absolute inset-0 bg-[url('./assets/bg/background.png')] bg-cover bg-center opacity-80"></div>

      {/* Card */}
      <div className="relative bg-white rounded-3xl flex flex-col items-center px-10 py-14 w-[90%] sm:w-[450px]">
        {/* Logo */}
        <img
          className="h-[35px] mb-6"
          src="/Logo.png"
          alt="tubewise logo"
        />

        {/* Content */}
        {isLoading ? (
          <>
            <h1 className="text-[24px] mb-4 font-semibold text-center">
              Connecting with Google...
            </h1>
            <CircularLoader />
          </>
        ) : error ? (
          <>
            <h1 className="text-[22px] mb-3 font-semibold text-red-600 text-center">
              {error}
            </h1>
            <button
              onClick={handleGoBack}
              className="text-gray-600 cursor-pointer border border-[#D1D1D1] px-6 py-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              Go Back
            </button>
          </>
        ) : null}
      </div>
    </section>
  );
};

export default GoogleCallback;
