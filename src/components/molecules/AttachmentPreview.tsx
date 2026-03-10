import { useEffect, useState } from "react";

interface Props {
  file?: File;
  fileUrl?: string;
  fileType?: string;
}

const AttachmentPreview = ({ file, fileUrl, fileType }: Props) => {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const type = file?.type || fileType || "";

  useEffect(() => {
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewSrc(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else if (fileUrl) {
      setPreviewSrc(fileUrl);
    }
  }, [file, fileUrl]);

  if (!previewSrc) return null;

  return (
    <div className="mt-8 pb-8 text-center max-h-[800px] overflow-auto">
      {type.startsWith("image") && (
        <img src={previewSrc} alt="Preview" className="max-h-[800px] mx-auto" />
      )}

      {type === "application/pdf" && (
        <iframe
          src={previewSrc}
          title="PDF Preview"
          className="w-full h-[1200px] border"
        />
      )}

      {type.startsWith("video") && (
        <video
          controls
          src={previewSrc}
          className="max-h-[400px] mx-auto"
        />
      )}

      {type === "text/plain" && (
        <iframe
          src={previewSrc}
          title="Text Preview"
          className="w-full h-[400px] border rounded"
        />
      )}

      {!["image", "application/pdf", "video", "text/plain"].some((t) =>
        type.startsWith(t)
      ) && (
        <p className="text-gray-700">
         Preview not available for this file type.
        </p>
      )}
    </div>
  );
};

export default AttachmentPreview;
