import Select from "react-select";
import { components } from "react-select";
import { ChevronDown } from "lucide-react";
import type { StylesConfig } from "react-select";
import type { ReactNode } from "react";

interface Option {
  value: string | number;
  label: string;
}

interface InputSingleSelectProps {
  label: string;
  placeholder: string;
  error?: string;
  options: Option[];
  value: string | number | null;
  onChange: (value: string | number | null) => void;
}

const customStyles: StylesConfig<Option, false> = {
  control: (provided, state) => ({
    ...provided,
    borderRadius: 9999,
    borderColor: state.isFocused ? "#000" : "#d1d1d1",
    boxShadow: state.isFocused ? "0 0 0 1px #000" : "none",
    "&:hover": {
      borderColor: "#000",
    },
    padding: "2px 8px",
    minHeight: "40px",
  }),
  dropdownIndicator: (provided) => ({
    ...provided,
    padding: "0 12px",
  }),
  indicatorSeparator: () => ({ display: "none" }),
  valueContainer: (provided) => ({
    ...provided,
    padding: "0 8px",
  }),
};

const CustomDropdownIndicator = (props: any): ReactNode => {
  return (
    <components.DropdownIndicator {...props}>
      <ChevronDown fill="black" color="none" size={20} />
    </components.DropdownIndicator>
  );
};

export default function InputSingleSelect({
  label,
  placeholder,
  error,
  options,
  value,
  onChange,
}: InputSingleSelectProps) {
  return (
    <div className="flex flex-col items-start gap-y-[12px] w-full">
      <label className="text-sm">{label}</label>
      <div className="space-y-0.5 w-full">
        <Select
            className="text-sm w-full"
            styles={customStyles}
            components={{ DropdownIndicator: CustomDropdownIndicator }}
            placeholder={placeholder}
            options={options}
            value={options.find((opt) => opt.value === value) || null}
            onChange={(opt) => onChange(opt ? opt.value : null)}
            isClearable
        />
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </div>
    </div>
  );
} 