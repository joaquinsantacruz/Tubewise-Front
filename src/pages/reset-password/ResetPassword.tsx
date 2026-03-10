import React, { useEffect, useState } from "react";
// import { useNavigate } from 'react-router-dom';
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import InputString from "../../components/atoms/InputString";
import ButtonRed from "../../components/atoms/ButtonRed";
import { reset_password } from "../../services/auth.service";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { resetPassowrdSchema } from "../../schemas/reset_password.schema";
import ErrorMessage from "../../components/atoms/ErrorMessage";
import { useSearchParams } from "react-router-dom";

const ResetPassword: React.FC = () => {
  // const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const tokenReset = searchParams.get("token") ?? "";

  type ResetPasswordInputs = {
    password: string;
  };

  const form = useForm<ResetPasswordInputs>({
    resolver: yupResolver(resetPassowrdSchema),
    mode: "onChange",
  });

  const register = form.register;
  const handleSubmit = form.handleSubmit;
  const errors = form.formState.errors;
  const [generalError, setGeneralError] = useState<string>("");

  const [verPassword, setVerPassword] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const handleResetPassword = async (data: ResetPasswordInputs) => {
    try {
      setIsLoading(true);
      await reset_password(tokenReset, data.password);
      setIsSuccess(true);
    } catch (error) {
      console.error("Reset password error:", error);
      // setGeneralError("Connection error. Try again later.");
      setGeneralError("Connection error. Try again later.");
    } finally {
      console.log("Token Password", tokenReset);
      setIsLoading(false);
    }
  };

  useEffect(() => {}, []);

  return (
    <>
      <section className="bg-[#4587FF] inter h-screen max-sm:overflow-auto max-sm:overflow-x-hidden max-sm:flex items-center justify-center overflow-hidden w-full relative">
        {/* bloque 1 */}
        <div className="bg-[url(./assets/bg/background.png)] h-full max-lg:bg-size-[150%] max-sm:h-screen max-sm:fixed max-[1440px]:bg-size-[81%] bg-size-[70%] bg-bottom-left w-full    bg-no-repeat"></div>

        <div className="bg-white sm:absolute top-20 transform sm:-translate-x-[50%] max-sm:translate-x-[0] left-1/2 rounded-2xl flex flex-col items-center w-full sm:max-w-[500px] max-sm:mt-0 max-sm:w-[92%] px-6 sm:px-10 py-10 shadow-lg">
          {/* Logo opcional */}
          {/* <div className='mb-4'>
    <img className='h-[35px]' src="/Logo.png" alt="tubewise logo" />
  </div> */}
          <div className="w-full flex items-center justify-start mb-5">
            <Link
              to="/login"
              className="flex gap-x-1 border items-center hover:border-black transition-all px-2 rounded-full py-1.5 border-[#D1D1D1] text-sm"
            >
              <ArrowLeft size={17} />
              Back
            </Link>
          </div>
          {/* Título y descripción */}
          {!isSuccess ? (
            <>
              <div className="w-full text-center mb-6">
                <h1 className="text-2xl max-sm:text-xl font-semibold mb-2">
                  Reset Password
                </h1>
                <p className="text-sm text-gray-600 mb-1">
                  You're almost there!
                </p>
                <p className="text-sm text-gray-600">
                  Enter your new password below, then confirm it to complete the
                  reset.
                </p>
              </div>

              {generalError && (
                <>
                  <div className="my-4">
                    <ErrorMessage>{generalError}</ErrorMessage>
                  </div>
                </>
              )}

              {/* Formulario */}
              <form
                onSubmit={handleSubmit(handleResetPassword)}
                className="w-full space-y-5"
              >
                <InputString
                  type="password"
                  label="Password"
                  placeholder="Enter your new password"
                  showPassword={verPassword}
                  {...register("password")}
                  error={errors.password?.message}
                  togglePassword={() => setVerPassword(!verPassword)}
                />
                <ButtonRed load={isLoading} succes={isSuccess}>
                  Confirm
                </ButtonRed>
              </form>
            </>
          ) : (
            <>
              <div className="w-full flex flex-col items-center inter py-20 text-center">
                <h1 className="text-2xl inter-semibold mb-2">
                  Password changed
                </h1>
                <p className="text-sm mb-6 text-gray-600">
                  Go back to login and start the session.
                </p>
                <Link
                  to="/login"
                  className="flex gap-x-1 w-50 border items-center justify-center hover:border-black transition-all px-2 rounded-full py-1.5 border-[#D1D1D1] text-sm"
                >
                  Sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default ResetPassword;
