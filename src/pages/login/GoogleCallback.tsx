import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login_with_google } from "../../services/google.service";

const GoogleCallback: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code: string = params.get("code") || "";

    console.log(code);
    if (!code) {
      // No hay code → error
      navigate("/login");
      return;
    }

    // Guardar en state que ya se usó el código
    if (sessionStorage.getItem("google-code-used") === code) {
      console.warn("This code has already been used");
      return;
    }

    sessionStorage.setItem("google-code-used", code);

    login_with_google(code)
      .then(() => navigate("/"))
      .catch(() => {
        console.log("Error with google.");
        navigate("/login");
      });
  }, []);

  return (
    <>
      <section className="bg-[#4587FF] inter h-screen max-sm:overflow-auto max-sm:overflow-x-hidden max-sm:flex items-center justify-center overflow-hidden w-full relative">
        {/* bloque 1 */}
        <div className="bg-[url(./assets/bg/background.png)] h-full max-lg:bg-size-[150%] max-sm:h-screen max-sm:fixed max-[1440px]:bg-size-[81%] bg-size-[70%] bg-bottom-left w-full    bg-no-repeat"></div>

        {/* bloque 2 */}
        <div className="bg-white sm:absolute top-20 transform translate-x-[-50%] left-1/2 rounded-3xl flex flex-col items-center max-sm:px-8 px-15 py-20 max-sm:py-10 max-sm:mt-0  max-sm:translate-x-[0%] max-sm:w-[300px] max-sm:m-4  sm:max-w-[450px] w-[100%]">
          {/* logo */}

          <div className="mb-6 max-sm:mb-0">
            <img
              className="h-[35px] max-sm:h-[30px]"
              src="/Logo.png"
              alt="tubewise logo"
            />
          </div>

          {/* text */}

          <div className="mt-10 mb-6 text-center">
            <h1 className="text-[26px] max-sm:text-[23px] mb-[13px] inter-semibold">
              Connecting with google...
            </h1>
          </div>
        </div>
      </section>
    </>
  );
};

export default GoogleCallback;
