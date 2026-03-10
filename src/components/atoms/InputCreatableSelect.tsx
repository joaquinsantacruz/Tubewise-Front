import CreatableSelect from "react-select/creatable";
import { components } from "react-select";
import type { StylesConfig } from "react-select";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { create_category } from "../../services/ideas-categories.service";
import { useCategories } from "../../hooks/useCategories";

interface Option {
  value: string;
  label: string;
}

interface InputCreatableSelectProps {
  label: string;
  placeholder: string;
  error?: string;
  options: Option[];
  onChange: (selected: string[]) => void;
  value: string[];
  workspaceId: number | undefined;
}

const CustomDropdownIndicator = (props: any): ReactNode => {
  return (
    <components.DropdownIndicator {...props}>
      <ChevronDown fill="black" color="none" size={20} />
    </components.DropdownIndicator>
  );
};

  const customStyles: StylesConfig<Option, true> = {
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

export default function InputCreatableSelect({
  label,
  placeholder,
  error,
  options,
  onChange,
  value,
  workspaceId,
}: InputCreatableSelectProps) {
  const [internalOptions, setInternalOptions] = useState<Option[]>(options);
  const { refetchCategories } = useCategories();

  useEffect(() => {
    setInternalOptions(options);
  }, [options]);



  const handleCreateOption = async (inputValue: string) => {
    if (!workspaceId) return;

    try {
      await create_category(workspaceId, inputValue);
      
      await refetchCategories();
      onChange([...value, inputValue]);
    } catch (error) {
      console.error("Error creating category:", error);
    }
  };

  return (
    <div className="flex flex-col items-start gap-y-[12px] w-full">
      <label className="text-sm">{label}</label>

      <CreatableSelect
        isMulti
        className="text-sm w-full"
        styles={customStyles}
        components={{ DropdownIndicator: CustomDropdownIndicator }}
        placeholder={placeholder}
        options={internalOptions}
        value={value.map((v) => ({ value: v, label: v }))}
        onChange={(selected) =>
          onChange((selected as Option[]).map((opt) => opt.value))
        }
        onCreateOption={handleCreateOption}
      />

      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  );
}
