import { forwardRef } from "react";
import type { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  placeholder: string;
}

const InputSelect = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, children, placeholder, ...rest }, ref) => {
    return (
      <div className="flex flex-col items-start gap-y-[12px]">
        <label className="text-sm" htmlFor={rest.name}>
          {label}
        </label>

        <select
          ref={ref}
          aria-placeholder={placeholder}
          className="rounded-[100px] border border-[#D1D1D1] text-sm w-full px-4 py-2.5 bg-white appearance-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg fill='black' height='24' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "calc(100% - 1rem) center",
            backgroundSize: "1.5rem 1.5rem",
          }}
          {...rest}
        >
          {children}
        </select>

        {error && <p className="text-red-500 text-sm">{error}</p>}
      </div>
    );
  }
);

export default InputSelect;
