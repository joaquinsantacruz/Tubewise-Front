import React from "react";
import TitleSection from "../../components/atoms/TitleSection";
import MetricCard from "../../components/molecules/MetricCard";
import UrgentsTasks from "../../components/molecules/UrgentsTasks";
import TaskChartContainer from "../../components/molecules/TaskChartContainer";
import UpcomingVideosOverview from "../../components/molecules/UpcomingVideosOverview";

const Dashboard: React.FC = () => {
  const data = [20, 30, 40, 40, 35, 50, 60];
  const data2 = [20, 30, 40, 40, 35, 50, 60];
  const data3 = [20, 30, 20, 40, 35, 50, 60];
  return (
    <>
      <section>
        <TitleSection>Dashboard</TitleSection>
        <div className="flex justify-between mt-4 max-lg:flex-col  items-center gap-6">
          <MetricCard
            title="Views Over Time"
            value="5,200"
            percentage="18,50"
            date="Mar 21"
            data={data}
          />
          <MetricCard
            title="Watch Time"
            value="210 hr"
            percentage="10,25"
            date="Mar 21"
            data={data2}
          />
          <MetricCard
            title="Subscribers"
            value="350 k"
            percentage="18,50"
            date="Mar 21"
            data={data3}
          />
        </div>
      </section>
      <section className='mt-6 flex gap-6 max-[1543px]:h-[360px] max-[1120px]:h-auto  h-[320px] max-[1120px]:flex-col'>
        <UrgentsTasks />
        <TaskChartContainer />
      </section>
      <section className='my-6'>
        <UpcomingVideosOverview />
      </section>
    </>
  );
};

export default Dashboard;
