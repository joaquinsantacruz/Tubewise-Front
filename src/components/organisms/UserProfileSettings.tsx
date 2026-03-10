import React, { useState, useEffect, useRef, useContext } from "react";
import { useUser } from "../../hooks/useSession";
import type { User } from "../../types/user";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import { useChannel } from "../../contexts/ChannelContext";
import { USER_ROLES } from "../../constants/userRoles";
import ButtonRed from "../atoms/ButtonRed";
import { Info } from "lucide-react";
import {
  updateProfilePicture,
  updateProfileInfo,
  user_info,
} from "../../services/user.service";
import { useToast } from "../../hooks/useToast";
import { SessionContext } from "../../contexts/SessionContext";
import SettingsTabLoader from "../molecules/SettingsTabLoader";
import ErrorMessage from "../atoms/ErrorMessage";

const UserProfileSettings: React.FC = () => {
  const userData = useUser();
  const { channelRole } = useChannel();
  const { showToast } = useToast();
  const sessionContext = useContext(SessionContext);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<User>({
    id: 0,
    name: "",
    email: "",
    profile_picture: "",
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [error, setError] = useState<string | null>(null);

  // Fetch latest user data including profile picture
  const fetchLatestUserData = async (userId: number) => {
    try {
      const response = await user_info(userId);
      const latestUserData = response.data;

      setUser(latestUserData);
      setFormData({
        name: latestUserData.name || "",
        email: latestUserData.email || "",
      });
    } catch (error) {
      console.error("Failed to fetch latest user data:", error);
      if (userData) {
        setUser(userData);
        setFormData({
          name: userData.name || "",
          email: userData.email || "",
        });
      }
    }
  };

  useEffect(() => {
    if (userData && userData.id) {
      fetchLatestUserData(userData.id);
      setIsLoading(false);
    }
  }, [userData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setError(null);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfilePictureClick = () => {
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Please select an image smaller than 5MB.");
      return;
    }

    setError(null);
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreviewUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!user.id || !sessionContext) return;

    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Both name and email are required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      // Upload new picture if selected
      let updatedProfilePicture = user.profile_picture;
      if (selectedFile) {
        try {
          const pictureResponse = await updateProfilePicture(selectedFile);
          updatedProfilePicture =
            pictureResponse.profile_picture || user.profile_picture;
        } catch {
          setError("Failed to update profile picture. Please try again.");
          setIsSaving(false);
          return;
        }
      }

      // Update user info
      const updatedProfile = {
        id: user.id,
        name: formData.name,
        email: formData.email,
        profile_picture: updatedProfilePicture,
      };

      const response = await updateProfileInfo(updatedProfile);

      const updatedUser = {
        ...user,
        name: response.name,
        email: response.email,
        profile_picture: response.profile_picture || updatedProfilePicture,
      };

      setUser(updatedUser);
      sessionContext.updateUser(updatedUser);
      setSelectedFile(null);
      setPreviewUrl("");
      setIsEditing(false);

      showToast({
        type: "success",
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
    } catch {
      setError("Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setError(null);
    setFormData({
      name: user.name || "",
      email: user.email || "",
    });
    setSelectedFile(null);
    setPreviewUrl("");
    setIsEditing(false);
  };

  const getCurrentProfilePicture = () => {
    if (previewUrl) return previewUrl;
    return user.profile_picture || profilePlaceholder;
  };

  if (isLoading) {
    return (
      <SettingsTabLoader
        title="Profile"
        description="Manage your account settings and preferences"
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E7E7E7] overflow-hidden">
      <div className="px-8 py-6 border-b border-[#E7E7E7]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Profile</h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage your account settings and preferences
            </p>
          </div>
          {!isEditing && (
            <button
              className="text-sm text-[#FA280F] hover:text-[#FF3F28] font-medium transition-colors cursor-pointer"
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="px-8 py-6">
        {error && (
          <>
            <div className="mb-4">
              <ErrorMessage>{error}</ErrorMessage>
            </div>
          </>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Profile Picture Section */}
          <div className="flex flex-col items-center lg:items-start gap-4 min-w-46">
            <div className="relative">
              <div className="w-24 h-24 border-2 border-[#E7E7E7] rounded-full overflow-hidden flex items-center justify-center bg-gray-50">
                {isSaving ? (
                  <div className="flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-[#FA280F] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <img
                    className="w-full h-full object-cover"
                    src={getCurrentProfilePicture()}
                    alt="Profile"
                  />
                )}
              </div>
              {isEditing && (
                <button
                  className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#FA280F] text-white rounded-full flex items-center justify-center text-sm hover:bg-[#FF3F28] transition-colors cursor-pointer"
                  onClick={handleProfilePictureClick}
                  disabled={isSaving}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            <div className="text-center lg:text-left">
              <p className="text-sm text-gray-500">Role</p>
              <p className="font-medium text-gray-800">
                {channelRole === USER_ROLES.CHANNEL_MANAGER
                  ? "Channel Manager"
                  : channelRole === USER_ROLES.ASSISTANT_MANAGER
                  ? "Assistant Manager"
                  : "Collaborator"}
              </p>
            </div>
          </div>

          {/* Profile Information Section */}
          <div className="w-full">
            <div className="space-y-6 lg:max-w-md">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={`w-full px-4 py-3 border rounded-full text-sm transition-colors ${
                    isEditing
                      ? "border-[#E7E7E7] focus:outline-none focus:ring-2 focus:ring-[#FA280F] focus:border-transparent"
                      : "border-gray-200 bg-gray-50 text-gray-500"
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={`w-full px-4 py-3 border rounded-full text-sm transition-colors ${
                    isEditing
                      ? "border-[#E7E7E7] focus:outline-none focus:ring-2 focus:ring-[#FA280F] focus:border-transparent"
                      : "border-gray-200 bg-gray-50 text-gray-500"
                  }`}
                />
                <div className="text-gray-600 text-sm flex items-start py-1 gap-x-2.5">
                  <Info />{" "}
                  <p>
                    If you change your email address, you will be redirected to
                    the login page to log back into your account.
                  </p>
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-3 pt-4">
                  <ButtonRed
                    h="h-10"
                    w="w-24"
                    click={handleSave}
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <div className="flex items-center justify-center">
                        <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                      </div>
                    ) : (
                      "Save"
                    )}
                  </ButtonRed>
                  <button
                    className="px-6 py-2 text-sm border cursor-pointer border-[#E7E7E7] text-gray-700 rounded-full hover:bg-gray-50 transition-colors"
                    onClick={handleCancel}
                    disabled={isSaving}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileSettings;
