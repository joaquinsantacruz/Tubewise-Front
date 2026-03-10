import { useEffect, useState } from "react";
import { Transition } from "@headlessui/react";
import { Fragment } from "react";
import { useIdeas } from "../../hooks/useIdeas";
import ButtonWhite from "../atoms/ButtonWhite";
import { useCategories } from "../../hooks/useCategories";

interface Props {
  onClose?: () => void;
}

const IdeasFilterCategory: React.FC<Props> = ({ onClose }) => {
  const { setSelectedCategories, selectedCategories, categories } =
    useCategories();
  const [search, setSearch] = useState("");
  const { setCategoryId } = useIdeas();
  const [show, setShow] = useState<boolean>(false);

  useEffect(() => {
    setShow(true);
  }, []);

  const handleCheckbox = (name: string) => {
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]
    );
  };

  const handleApply = () => {
    setCategoryId(selectedCategories);
    onClose?.();
  };

  const clearCategories = () => {
    setCategoryId([]);
    setSelectedCategories([]);
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Transition
      as={Fragment}
      show={show}
      enter="transition ease-out duration-300"
      enterFrom="opacity-0 translate-y-3"
      enterTo="opacity-100 translate-y-0"
      leave="transition ease-in duration-200"
      leaveFrom="opacity-100 translate-y-0"
      leaveTo="opacity-0 translate-y-3"
    >
      <div className="absolute z-20 top-41 right-7 w-[290px] bg-white border flex flex-col items-center border-gray-200 shadow-lg rounded-3xl">
        <div className="p-7 px-0 flex flex-col h-full">
          <div className="flex w-full justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Category Filter
            </h2>
            <ButtonWhite h="h-6" onClick={clearCategories} w="w-15 mb-2.5">
              Clear
            </ButtonWhite>
          </div>

          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition mb-3"
          />

          <div className="flex-1 overflow-y-auto pr-1">
            {filteredCategories.map((cat) => (
              <label
                key={cat.id}
                className="flex items-center gap-2 text-sm py-1 text-gray-700 hover:bg-gray-50 px-2 rounded-md cursor-pointer"
              >
                <input
                  type="checkbox"
                  className="accent-red-500"
                  checked={selectedCategories.includes(cat.name)}
                  onChange={() => handleCheckbox(cat.name)}
                />
                {cat.name}
              </label>
            ))}
            {filteredCategories.length === 0 && (
              <p className="text-gray-400 text-sm mt-2">No results found</p>
            )}
          </div>
        </div>

        <button
          onClick={handleApply}
          className="bg-[#FA280F] cursor-pointer mb-7 hover:opacity-85 text-white font-medium text-sm h-9 w-[80%] transition rounded-full"
        >
          Apply
        </button>
      </div>
    </Transition>
  );
};

export default IdeasFilterCategory;
