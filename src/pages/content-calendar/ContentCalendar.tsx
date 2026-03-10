import React from "react";
import ContentCalendar from "../../components/organisms/ContentCalendar";

const CalendarPage: React.FC = () => {
  return (
    <section className="w-full h-full flex flex-col items-stretch justify-stretch">
      <div className="flex-1 flex h-full pb-8">
        <ContentCalendar />
      </div>
    </section>
  );
};

export default CalendarPage;