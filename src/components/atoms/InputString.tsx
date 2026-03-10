import { forwardRef } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

type InputsProps = {
  label: string;
  error?: string;
  showPassword?: boolean;
  togglePassword?: () => void;
  asTextarea?: boolean;
  type: string;
} & (InputHTMLAttributes<HTMLInputElement> | TextareaHTMLAttributes<HTMLTextAreaElement>);

const InputString = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputsProps>(
  (
    { type = "text", label, error, showPassword, togglePassword, asTextarea = false, ...rest },
    ref
  ) => {
    const isPassword = type === "password";

    return (
      <div
        className={`flex flex-col items-start gap-y-[12px] ${
          isPassword && !asTextarea ? "relative" : ""
        }`}
      >
        <label className="text-sm" htmlFor={(rest as any).name}>
          {label}
        </label>

        <div className="w-full flex flex-col gap-0.5">
          {asTextarea ? (
            <textarea
              ref={ref as any}
              className="rounded-[20px] border border-[#D1D1D1] text-sm w-full px-4 py-2.5 resize-none"
              {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              autoComplete={isPassword ? "current-password" : "off"}
              ref={ref as any}
              type={isPassword && showPassword ? "text" : type}
              className="rounded-[100px] border border-[#D1D1D1] text-sm w-full px-4 py-2.5"
              {...(rest as InputHTMLAttributes<HTMLInputElement>)}
            />
          )}

          {!asTextarea && isPassword && togglePassword && (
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
      </div>
    );
  }
);

export default InputString;
