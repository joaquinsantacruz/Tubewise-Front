import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { link_google_channel_callback } from "../../services/google.service";
import { useWorkspace } from "../../hooks/useWorkspace";
import { useChannel } from "../../contexts/ChannelContext";
import CircularLoader from "../../components/atoms/Loaders/CircularLoader";

const GoogleLinkCallback: React.FC = () => {
  const navigate = useNavigate();
  const { refetchWorkspace } = useWorkspace();
  const { refetchChannels, channels, setChannelCreated } = useChannel();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shouldCheckChannels, setShouldCheckChannels] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code: string = params.get("code") || "";
    const state = params.get("state");

    if (!code) {
      navigate("/login");
      return;
    }

    if (sessionStorage.getItem("youtube-code-used") === code) {
      console.warn("This code has already been used");
      return;
    }

    sessionStorage.setItem("youtube-code-used", code);

    link_google_channel_callback({ code, state })
      .then(async (data) => {
        await Promise.all([refetchWorkspace(), refetchChannels()]);
        setShouldCheckChannels(true);
        setChannelCreated({
          channel_name: data.channel_name,
          id: data.id,
          logo: data.logo,
        });
      })
      .catch(() => {
        setError("Failed to link Google account. Please try again.");
        setIsLoading(false);
      });
  }, [navigate, refetchWorkspace, refetchChannels]);

  useEffect(() => {
    if (shouldCheckChannels) {
      if (channels.length === 0) {
        setError(
          "No YouTube channels found for this Google account. Please make sure you have a YouTube channel associated with your Google account."
        );
        setIsLoading(false);
      } else {
        const redirectPath =
          sessionStorage.getItem("redirect-after-google") || "/";
        sessionStorage.removeItem("redirect-after-google");
        navigate(redirectPath);
      }
      setShouldCheckChannels(false);
    }
  }, [shouldCheckChannels, channels, navigate]);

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
              Linking your YouTube channel...
            </h1>
            <CircularLoader />
          </>
        ) : error ? (
          <>
            <h1 className="text-[22px] mb-3 font-semibold text-red-600 text-center">
              No Channels Found
            </h1>
            <p className="text-gray-600 mb-6 text-sm leading-relaxed text-center">
              {error}
            </p>
            <button
              onClick={handleGoBack}
              className="text-gray-600 border border-[#D1D1D1] px-6 py-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              Go Back
            </button>
          </>
        ) : (
          <>
            <h1 className="text-[24px] mb-2 font-semibold text-green-600 text-center">
              Channel linked successfully!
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

export default GoogleLinkCallback;
