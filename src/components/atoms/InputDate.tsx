import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";

type InputDateProps = {
  label: string;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>;

const InputDate = forwardRef<HTMLInputElement, InputDateProps>(
  ({ label, error, ...rest }, ref) => {
    return (
      <div className="flex flex-col items-start gap-y-[12px]">
        <label className="text-sm" htmlFor={rest.name}>
          {label}
        </label>

        <div className="w-full flex flex-col gap-0.5">
          <input
            ref={ref}
            type="date"
            className="rounded-[100px] border border-[#D1D1D1] text-sm w-full px-4 py-2.5"
            {...rest}
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
      </div>
    );
  }
);

export default InputDate;
