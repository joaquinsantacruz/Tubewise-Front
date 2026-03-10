import { useDelivery } from "../../hooks/useDelivery";
import { Upload } from "lucide-react";
import { useModal } from "../../hooks/useModal";

const AddAttachment = () => {
  const { addAttachment } = useDelivery();
  const { closeModal } = useModal();

  const handleFileUpload = (file: File) => {
    addAttachment(file);

    closeModal();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
    closeModal();
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className="border border-dashed border-gray-300 rounded-4xl p-6 my-3 flex items-center justify-center flex-col text-center w-full h-48 bg-white"
    >
      <Upload className="w-6 h-6 mb-2 text-black" />
      <p className="text-sm text-black">
        Drag a file here or{" "}
        <label
          htmlFor="file-upload"
          className="text-red-600 underline cursor-pointer"
        >
          select a file
        </label>
      </p>
      <input
        id="file-upload"
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
          closeModal();
        }}
      />
    </div>
  );
};

export default AddAttachment;
