import axios from "./axios.init.service";

export async function getYouTubeAnalytics(
  channelId: number,
  startDate: string,
  endDate: string
) {
  try {
    const res = await axios.get(`/youtube/analytics`, {
      params: {
        channel_id: channelId,
        start_date: startDate,
        end_date: endDate,
      },
    });

    return res.data; 
  } catch (err: any) {
    if (err.response) {
      console.error("Error:", err.response.data);
      throw err; 
    }
  }
}
