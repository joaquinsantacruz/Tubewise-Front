import { useState } from "react";
import ButtonRed from "../atoms/ButtonRed";
import InputString from "../atoms/InputString";
import { useDelivery } from "../../hooks/useDelivery";
import { useModal } from "../../hooks/useModal";

const AddLinkDelivery = () => {
  const { addLink } = useDelivery();
  const [url, setUrl] = useState("");
  const [url_description, setUrlDescription] = useState("");
  const [isSucces, setIsSucces] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { closeModal } = useModal();

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !url_description) return;

    setIsLoading(true);
    addLink({ url, url_description });
    setIsSucces(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSucces(false);
      setUrl("");
      setUrlDescription("");
      closeModal();
    }, 100);
  };

  return (
    <form onSubmit={handleAddLink} className="flex flex-col gap-y-4 mt-10">
      <InputString
        type="text"
        label="URL"
        value={url}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setUrl(e.target.value)
        }
        placeholder="Insert the URL"
      />

      <InputString
        type="text"
        label="Description"
        value={url_description}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setUrlDescription(e.target.value)
        }
        placeholder="Insert description"
      />

      <div className="flex w-full mt-5 justify-end gap-x-2">
        <ButtonRed succes={isSucces} load={isLoading} h="h-9" w="w-30">
          Add Link
        </ButtonRed>
      </div>
    </form>
  );
};

export default AddLinkDelivery;
