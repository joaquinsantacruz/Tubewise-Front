import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { relink_google_channel_callback } from "../../services/google.service";
import { useWorkspace } from "../../hooks/useWorkspace";
import { useChannel } from "../../contexts/ChannelContext";
import CircularLoader from "../../components/atoms/Loaders/CircularLoader";

const GoogleReLinkCallback: React.FC = () => {
  const navigate = useNavigate();
  const { refetchWorkspace } = useWorkspace();
  const { refetchChannels } = useChannel();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");

    // 🚫 Si no viene el code, probablemente el usuario canceló el permiso
    if (!code) {
      navigate("/login");
      return;
    }

    // ✅ Evitar que se use el mismo code dos veces (problema común en OAuth)
    if (sessionStorage.getItem("youtube-code-used") === code) {
      console.warn("This code has already been used");
      return;
    }

    sessionStorage.setItem("youtube-code-used", code);

    // 🔄 Llamada al callback del backend
    relink_google_channel_callback({ code, state })
      .then(async () => {
        await Promise.all([refetchWorkspace(), refetchChannels()]);
        setIsLoading(false);

        // ✅ Redirigir automáticamente al workspace o canal
        const redirectPath =
          sessionStorage.getItem("redirect-after-google") || "/";
        sessionStorage.removeItem("redirect-after-google");
        navigate(redirectPath);
      })
      .catch((err) => {
        console.error("Error in re-link callback:", err);
        setError(
          err?.message ||
            "Error while reconnecting with Google. Please try again."
        );
        setIsLoading(false);
      });
  }, [navigate, refetchWorkspace, refetchChannels]);

  const handleGoBack = () => {
    const redirectPath = sessionStorage.getItem("redirect-after-google") || "/";
    sessionStorage.removeItem("redirect-after-google");
    navigate(redirectPath);
  };

  return (
    <section className="bg-[#4587FF] inter h-screen flex items-center justify-center relative">
      {/* Background */}
      <div className="absolute inset-0 bg-[url('./assets/bg/background.png')] bg-cover bg-center opacity-80"></div>

      {/* Card */}
      <div className="relative bg-white rounded-3xl flex flex-col items-center px-10 py-14 w-[90%] sm:w-[450px]">
        <img
          className="h-[35px] mb-6"
          src="/Logo.png"
          alt="tubewise logo"
        />

        {isLoading ? (
          <>
            <h1 className="text-[24px] mb-4 font-semibold text-center">
              Relinking your YouTube channel...
            </h1>
            <CircularLoader/>
          </>
        ) : error ? (
          <>
            <h1 className="text-[22px] mb-3 font-semibold text-red-600 text-center">
              {error}
            </h1>
            <button
              onClick={handleGoBack}
              className="text-gray-600 border border-[#D1D1D1] cursor-pointer px-6 py-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              Go Back
            </button>
          </>
        ) : (
          <>
            <h1 className="text-[24px] mb-2 font-semibold text-green-600 text-center">
              Channel re-linked successfully!
            </h1>
            <button
              onClick={handleGoBack}
              className="mt-4 bg-[#4587FF] text-white px-6 py-2 rounded-full hover:bg-[#3570e0] transition-colors"
            >
              Continue
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default GoogleReLinkCallback;
