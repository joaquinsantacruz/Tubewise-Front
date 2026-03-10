import React, { useEffect, useState } from "react";
import MetricCard from "../../components/molecules/MetricCard";
import UrgentsTasks from "../../components/molecules/UrgentsTasks";
import TaskChartContainer from "../../components/molecules/TaskChartContainer";
import UpcomingVideosOverview from "../../components/molecules/UpcomingVideosOverview";
import ComingSoonBadge from "../../components/atoms/ComingSoonBadge";
import { useChannel } from "../../contexts/ChannelContext";
import { getYouTubeAnalytics } from "../../services/youtube.service";
import AppSuspenseLoader from "../../components/atoms/Loaders/AppSuspenseLoader";
import { useToast } from "../../hooks/useToast";
import GoogleButton from "../../components/atoms/GoogleButton";
import { relink_google_channel_redirect } from "../../services/google.service";
import { useWorkspace } from "../../hooks/useWorkspace";

const Dashboard: React.FC = () => {
  const { channelsSelected, channelRole } = useChannel();
  const { showToast } = useToast();
  const { workspace } = useWorkspace();

  const [loading, setLoading] = useState(false);
  const [typeError, setTypeError] = useState<"" | "Error" | "Disconnected">("");
  const [data, setData] = useState<any | null>(null);

  // 🔗 Re-link Google channel if disconnected
  const handleCreateAndLinkChannel = async () => {
    const currentPath = window.location.pathname;
    sessionStorage.setItem("redirect-after-google", currentPath);
    if (!workspace) return;
    if (!channelsSelected) return;
    await relink_google_channel_redirect(workspace.id, channelsSelected?.id);
  };

  // 🔍 Fetch analytics and handle caching
  useEffect(() => {
    if (channelRole !== "channel_manager") return;
    if (!channelsSelected) return;

    const cacheKey = `yt-analytics-${channelsSelected.id}`;
    const cached = sessionStorage.getItem(cacheKey);

    if (cached) {
      setData(JSON.parse(cached));
      return;
    }

    const fetchAnalytics = async () => {
      setLoading(true);
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 28);

      const formattedStart = startDate.toISOString().split("T")[0];
      const formattedEnd = endDate.toISOString().split("T")[0];

      try {
        const response = await getYouTubeAnalytics(
          channelsSelected.id,
          formattedStart,
          formattedEnd
        );

        if (response) {
          setData(response);
          sessionStorage.setItem(cacheKey, JSON.stringify(response));
        }
        console.log(response);
      } catch (error: any) {
        setData(null);

        if (error?.response?.status === 400) {
          showToast({
            type: "error",
            title: "Channel disconnected",
            description:
              "This YouTube channel needs to be reconnected to access analytics data.",
          });
          setTypeError("Disconnected");
        } else {
          showToast({
            type: "error",
            title: "Error fetching analytics",
            description:
              "An unexpected error occurred while loading analytics data.",
          });
          setTypeError("Error");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [channelsSelected?.id]);

  // 🌀 Loading screen
  if (channelRole !== "collaborator" && channelRole !== 'assistant_manger') {
    if (loading) {
      return <AppSuspenseLoader />;
    }

    // 🧱 If something went wrong, stop rendering
    if (!data && typeError === "Error") return null;

    // ⚠️ Show re-link UI if YouTube disconnected
    if (typeError === "Disconnected")
      return (
        <div className="bg-white flex max-w-[400px] rounded-2xl gap-y-5 mx-auto flex-col items-center justify-center p-10 text-center">
          <h2 className="text-xl font-semibold text-gray-800">
            You need to re-link this channel:
            <span className="text-red-500">
              {" "}
              {channelsSelected?.channel_name}
            </span>
          </h2>

          <div className="mt-2 h-32 w-32 border-[#D1D1D1] border rounded-full overflow-hidden">
            <img
              src={channelsSelected?.logo}
              className="w-full h-full object-contain"
              alt="Channel Logo"
            />
          </div>

          <p className="text-gray-500 text-sm mt-1">
            Select the same YouTube channel to restore analytics access.
          </p>

          <GoogleButton
            callback={handleCreateAndLinkChannel}
            text="Re-link Channel"
          />
        </div>
      );
  }

  // ✅ Safe sanitize function for numeric arrays
  const sanitizeData = (arr: any[]) =>
    Array.isArray(arr)
      ? arr.map((n) => (isNaN(Number(n)) ? 0 : Number(n)))
      : [];

  // 📊 Prepare clean data for charts
  const chartData = {
    views: sanitizeData(data?.daily?.map((d: any) => d.views)),
    watch_time: sanitizeData(data?.daily?.map((d: any) => d.watch_time)),
    subscribers: sanitizeData(data?.daily?.map((d: any) => d.subscribers)),
    dates: data?.daily?.map((d: any) => d.date) || [],
  };

  // 🖥️ Main dashboard layout
  return (
    <>
      <div className="mb-4">
        <ComingSoonBadge />
      </div>

      {channelRole === "channel_manager" && (
        <>
          <section>
            <div className="flex justify-between max-lg:flex-col items-center gap-6">
              <MetricCard
                title="Views"
                value={data?.totals?.views?.toLocaleString() || "0"}
                percentage={data?.totals?.views_change || "0"}
                date={chartData.dates?.[0] || ""}
                data={chartData.views}
              />

              <MetricCard
                title="Watch time"
                value={`${data?.totals?.watch_time || 0} hr`}
                percentage={data?.totals?.views_change || "0"}
                date={chartData.dates?.[0] || ""}
                data={chartData.watch_time}
              />

              <MetricCard
                title="Subscribers"
                value={data?.totals?.subscribers?.toLocaleString() || "0"}
                percentage={data?.totals?.subs_change || "0"}
                date={chartData.dates?.[0] || ""}
                data={chartData.subscribers}
              />
            </div>
          </section>
        </>
      )}

      <section className="mt-6 flex gap-6 max-[1543px]:h-[360px] max-[1120px]:h-auto h-[320px] max-[1120px]:flex-col">
        <UrgentsTasks />
        <TaskChartContainer />
      </section>

      <section className="my-6">
        <UpcomingVideosOverview />
      </section>
    </>
  );
};

export default Dashboard;
