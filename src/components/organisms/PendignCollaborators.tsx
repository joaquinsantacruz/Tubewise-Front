import { useEffect, useState } from "react";
import {
  get_invites_of_channel,
  delete_invite,
} from "../../services/channels-invites.service";
import { useChannel } from "../../contexts/ChannelContext";
import { Search, X } from "lucide-react";

interface Channel {
  id: number;
  logo?: string;
  channel_name: string;
}

interface Invite {
  id: number;
  user_invited_email: string;
  workspace_channel_id: number;
  workspace_id: number;
  invite_token: string;
  status: string;
  workspace_channel: Channel;
  created_at: string;
  expires_at: string;
  updated_at: string;
}

const PendignCollaborators = () => {
  const { channelsSelected } = useChannel();
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const formatShortDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  };

  const fetchPending = async () => {
    if (!channelsSelected?.id) return;
    try {
      setLoading(true);
      const resp: Invite[] = await get_invites_of_channel(channelsSelected.id);
      setInvites(resp);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setDeletingId(id);
      await delete_invite(id); 
      setInvites((prev) => prev.filter((i) => i.id !== id));
    } catch (e) {
      console.error("Failed to delete invite", e);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchPending();
  }, [channelsSelected?.id]);

  const pending = invites.filter((i) => i.status?.toLowerCase() === "pending");

  const norm = (s: string) => s.toLowerCase().trim();
  const filtered = pending.filter((i) =>
    norm(i.user_invited_email).includes(norm(query))
  );

  return (
    <>
      {/* Search bar */}
      <div className="mb-4 my-5 relative flex items-center gap-2">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by email"
          className="w-full rounded-full border border-[#d1d1d1] px-3 pl-9 py-2 text-sm outline-none "
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-xs absolute cursor-pointer right-5 bg-white"
          >
            <X color="#d1d1d1" strokeWidth={1.5} size={20} />
          </button>
        )}
      </div>

      <div className="text-xs text-gray-500 mb-2">
        {filtered.length} result{filtered.length !== 1 ? "s" : ""}
      </div>

      <div className="border rounded-lg my-5 border-[#d1d1d1]">
        {loading ? (
          <div className="text-sm p-3 text-center text-gray-500">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="text-sm p-3 text-gray-500">
            {query ? "No matches for that email." : "No pending invites."}
          </div>
        ) : (
          <ul className="divide-y divide-[#e6e6e6]">
            {filtered.map((inv) => (
              <li
                key={inv.id}
                className="py-4 px-3 flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium">
                    {inv.user_invited_email}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatShortDate(inv.created_at)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(inv.id)}
                  disabled={deletingId === inv.id}
                  aria-busy={deletingId === inv.id}
                  className="text-red-600 text-sm px-3 cursor-pointer py-1 border border-red-500 rounded-lg hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {deletingId === inv.id ? "Removing…" : "Remove invite"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default PendignCollaborators;
