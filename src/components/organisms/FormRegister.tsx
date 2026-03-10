import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerSchema } from "../../schemas/register.schemas";
import ButtonRed from "../atoms/ButtonRed";
import InputString from "../atoms/InputString";
import { register as registerUser } from "../../services/auth.service";
import { useToast } from "../../hooks/useToast";
import userPlaceholder from "../../assets/profile-placeholder.png";

type RegisterFormInputs = {
  name: string;
  email: string;
  password: string;
};

interface FormRegisterProps {
  onGoToLogin?: () => void;
}

const FormRegister: React.FC<FormRegisterProps> = ({ onGoToLogin }) => {
  const navigate = useNavigate();
  const [verPassword, setVerPassword] = useState(false);
  const { showToast } = useToast();
  const [generalError, setGeneralError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSucces, setIsSucces] = useState(false);
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(
    null
  );

  const form = useForm<RegisterFormInputs>({
    resolver: yupResolver(registerSchema),
    mode: "onBlur",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const onSubmit = async (data: RegisterFormInputs) => {
    setIsLoading(true);
    setGeneralError("");

    try {
      const { name, email, password } = data;
      await registerUser({
        name,
        email,
        password,
        profile_picture: profilePic || undefined,
      });
      setIsSucces(true);
      setIsLoading(false);
      showToast({
        type: "success",
        title: "Account created",
        description: `Welcome aboard, ${name}! Your account has been successfully created.`,
      });
      if (onGoToLogin) onGoToLogin();
      else navigate("/login");
    } catch (error: any) {
      const message = "Registration failed. " + error.message;
      setGeneralError(message);
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="inter w-full flex flex-col gap-y-[16px]"
    >
      {generalError && (
        <p className="inter text-red-500 text-sm">{generalError}</p>
      )}

      {/* Profile picture and Name in one row */}
      <div className="flex items-center gap-4 mb-4">
        {/* Profile picture as clickable upload */}
        <div className="flex flex-col items-center w-20 flex-shrink-0">
          <label className="cursor-pointer">
            <img
              src={profilePicPreview || userPlaceholder}
              alt="Profile Preview"
              className="w-20 h-20 object-cover rounded-full border-1 border-[#D1D1D1] hover:opacity-80 transition-opacity"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setProfilePicPreview(URL.createObjectURL(file));
                  setProfilePic(file);
                } else {
                  setProfilePicPreview(null);
                  setProfilePic(null);
                }
              }}
              className="hidden"
            />
          </label>
        </div>
        {/* Name input */}
        <div className="flex-1 flex flex-col">
          <InputString
            type="text"
            label="Name"
            placeholder="Enter your name"
            {...register("name")}
            error={errors.name?.message}
          />
        </div>
      </div>

      {/* Email full width below */}
      <div className="w-full flex flex-col mb-4">
        <InputString
          type="email"
          label="Email"
          placeholder="Enter your email"
          {...register("email")}
          error={errors.email?.message}
        />
      </div>

      {/* Password full width below */}
      <div className="w-full flex flex-col mb-4">
        <InputString
          type="password"
          label="Password"
          placeholder="Enter your password"
          {...register("password")}
          showPassword={verPassword}
          togglePassword={() => setVerPassword(!verPassword)}
          error={errors.password?.message}
        />
      </div>

      <ButtonRed load={isLoading} succes={isSucces} type="submit">
        Register
      </ButtonRed>

      {onGoToLogin && (
        <button
          type="button"
          className="mt-2 text-[#FA280F] hover:underline text-sm font-semibold"
          onClick={onGoToLogin}
        >
          Back to Login
        </button>
      )}
    </form>
  );
};

export default FormRegister;
