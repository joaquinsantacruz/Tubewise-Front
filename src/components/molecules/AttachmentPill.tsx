import { Eye, Download, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useModal } from "../../hooks/useModal";
import AttachmentPreview from "./AttachmentPreview";

interface attachments {
  id?: number;
  task_id?: number;
  file_url?: string;
  download_url?: string;
  file_name?: string;
  file_type?: string;
  uploaded_by?: number;
  uploaded_at?: string;
}

const AttachmentPill = ({
  attachment,
  file,
  remove,
}: {
  attachment?: attachments;
  file?: File;
  remove?: () => void;
}) => {
  const { openModal } = useModal();

   const [fileUrl, setFileUrl] = useState<string | undefined>();

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setFileUrl(url);
      return () => URL.revokeObjectURL(url); 
    }
  }, [file]);


  const handlePreview = () => {
    openModal(
     "Attachment preview - " + (attachment?.file_name || file?.name),
      <AttachmentPreview
        fileUrl={attachment?.download_url || fileUrl}
        fileType={attachment?.file_type || file?.type}
        file={file}
      />, 
      undefined,
      "max-w-[800px]"
    );
  };

  return (
    <>
      {attachment ? (
        <>
          <div className="p-2.5 px-4 justify-between gap-x-4 border border-[#d1d1d1] items-center rounded-full flex">
            <div className="flex items-center gap-x-4">
              <div className="text-sm">
                <p className="line-clamp-1 break-all">{attachment?.file_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-x-2">
              <Eye onClick={handlePreview} size={15} className="cursor-pointer" color="red" />

              <a
                download={attachment?.download_url}
                href={attachment?.download_url}
                className="cursor-pointer"
              >
                <Download size={15} color="red" />
              </a>
            </div>
          </div>
        </>
      ) : file ? (
        <>
          <div className="p-2.5 px-4 justify-between gap-x-4 border border-[#d1d1d1] items-center rounded-full flex">
            <div className="flex items-center gap-x-4">
              <div className="text-sm">
                <p className="line-clamp-1 break-all">{file.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-x-2">
              <Eye onClick={handlePreview} className="cursor-pointer" size={15} color="red" />
              {typeof file === "string" ? (
                <a download href={file} className="cursor-pointer">
                  <Download size={15} color="red" />
                </a>
              ) : (
                <a
                  download={file.name}
                  href={fileUrl}
                  className="cursor-pointer"
                >
                  <Download size={15} color="red" />
                </a>
              )}

              <Trash2
                className="cursor-pointer"
                onClick={remove}
                size={15}
                color="red"
              />
            </div>
          </div>
        </>
      ) : (
        <></>
      )}
    </>
  );
};

export default AttachmentPill;
