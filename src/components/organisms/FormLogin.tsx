import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import { loginSchema } from "../../schemas/login.schema";
import { Check } from "lucide-react";
import ButtonRed from "../atoms/ButtonRed";
import InputString from "../atoms/InputString";
import { useToast } from "../../hooks/useToast";

import { login } from "../../services/auth.service";

type LoginFormInputs = {
  email: string;
  password: string;
};

const FormLogin: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [rememberMe, setRememberMe] = useState(false);
  const [verPassword, setVerPassword] = useState(false);
  const [generalError, setGeneralError] = useState("");

  const form = useForm<LoginFormInputs>({
    resolver: yupResolver(loginSchema),
    mode: "onBlur",
  });

  const register = form.register;
  const handleSubmit = form.handleSubmit;
  const errors = form.formState.errors;

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSucces, setIsSucces] = useState<boolean>(false);

  const onSubmit = async (data: LoginFormInputs) => {
    setIsLoading(true);
    setGeneralError("");

    const email: string = data.email;
    const password: string = data.password;

    login({ email, password })
      .then(({}) => {
        setIsLoading(false);
        setIsSucces(true);
        showToast({
          type: "success",
          title: "Login successful",
          description: `Welcome back! You've successfully logged in.`,
        });
        navigate("/");
      })
      .catch(() => {
        setIsLoading(false);
        setGeneralError("Incorrect email or password. Please try again.");
      });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="inter w-full flex flex-col gap-y-[30px]"
    >
      {generalError && (
        <p className="inter text-red-500 text-sm">{generalError}</p>
      )}

      <InputString
        type="email"
        label="Email"
        placeholder="Enter your email"
        {...register("email")}
        error={errors.email?.message}
      />

      <InputString
        type="password"
        label="Password"
        placeholder="Enter your password"
        {...register("password")}
        error={errors.password?.message}
        showPassword={verPassword}
        togglePassword={() => setVerPassword(!verPassword)}
      />

      <div className="flex flex-col gap-2">
        <div className="flex justify-between my-2 max-sm:flex-col max-sm:gap-y-5 max-sm:w-full sm:items-center">
          <label className="flex items-center">
            <div
              className="border-[#FF3F28] text-[#FF3F28] border h-3.5 w-3.5 rounded-[3px] mr-2"
              onClick={() => setRememberMe(!rememberMe)}
            >
              <span className="text-[2px] flex items-center justify-center">
                {rememberMe ? <Check size={12} /> : null}
              </span>
            </div>
            <p className="select-none text-sm">Remember me</p>
          </label>
          <Link
            to="/forgot-password"
            className="text-red-500 hover:underline transition-all max-sm:text-center text-sm"
          >
            Forgot your password?
          </Link>
        </div>

        <ButtonRed load={isLoading} succes={isSucces} type="submit">
          Login
        </ButtonRed>
      </div>
    </form>
  );
};

export default FormLogin;
