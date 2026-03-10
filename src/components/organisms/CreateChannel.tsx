import React from "react";
import GoogleButton from "../atoms/GoogleButton";
import { useWorkspace } from "../../hooks/useWorkspace";
import { link_google_channel_redirect } from "../../services/google.service";
const CreateChannel: React.FC = () => {
  const { workspace } = useWorkspace();
  const handleCreateAndLinkChannel = async () => {
    const currentPath = window.location.pathname;
    sessionStorage.setItem("redirect-after-google", currentPath);
    if (!workspace) return;
    await link_google_channel_redirect(workspace.id);
  };
  return (
    <>
      <div className="py-2 mt-5 flex flex-col gap-y-5">
        <p>
          To create a channel, you must link your YouTube account via Google.
          This will create a channel using your YouTube channel's data.
        </p>

        <GoogleButton
          callback={handleCreateAndLinkChannel}
          text="Link Channel"
        />
      </div>
    </>
  );
};

export default CreateChannel;
