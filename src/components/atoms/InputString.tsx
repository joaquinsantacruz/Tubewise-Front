import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputsProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  showPassword?: boolean;
  togglePassword?: () => void;
}

const InputString = forwardRef<HTMLInputElement, InputsProps>(
  (
    { type = "text", label, error, showPassword, togglePassword, ...rest },
    ref
  ) => {
    const isPassword = type === "password";

    return (
      <div
        className={`flex flex-col items-start gap-y-[12px] ${
          isPassword ? "relative" : ""
        }`}
      >
        <label className="text-sm" htmlFor={rest.name}>
          {label}
        </label>

        <input
          autoComplete={isPassword ? "current-password" : "off"}
          ref={ref}
          type={isPassword && showPassword ? "text" : type}
          className="rounded-[100px] border border-[#D1D1D1] text-sm w-full px-4 py-2.5"
          {...rest}
        />

        {isPassword && togglePassword && (
          <span
            onClick={togglePassword}
            className="cursor-pointer opacity-50 right-4 absolute top-[45px]"
          >
            {showPassword ? (
              <Eye size={18} strokeWidth={2} />
            ) : (
              <EyeOff size={18} strokeWidth={2} />
            )}
          </span>
        )}

        {error && <p className="text-red-500 text-sm">{error}</p>}
      </div>
    );
  }
);

export default InputString;
