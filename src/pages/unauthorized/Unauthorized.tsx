import { AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center h-[80vh]">
      <div className="flex items-center gap-3 mb-4">
        <AlertTriangle className="w-12 h-12 text-[#FA280F]" />
        <span className="text-5xl font-extrabold text-[#FA280F]">401</span>
      </div>
      <h1 className="text-2xl font-bold text-black mb-2">Unauthorized Access</h1>
      <p className="text-base text-gray-600 text-center max-w-md mb-6">
        You don’t have permission to view this page or access this content. If you believe this is a mistake, please contact an administrator.
      </p>
      <button
        onClick={() => navigate("/")}
        className="px-6 py-2 bg-[#FA280F] text-white rounded-full font-semibold shadow hover:bg-[#FA280F]/80 cursor-pointer transition"
      >
        Go to Home
      </button>
    </div>
  );
}
