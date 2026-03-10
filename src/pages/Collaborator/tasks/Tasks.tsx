import PriorityFilterTask from "../../../components/molecules/PriorityFilterTask";
import { useTasks } from "../../../hooks/useTasks";

import TasksTable from "../../../components/organisms/TasksTable";
import { useEffect } from "react";
const Tasks = () => {
  const { myTasks, setEnableTasks } = useTasks();

  useEffect(() => {
    setEnableTasks(true);    

    return () => (
      setEnableTasks(false)
    )
  }, [])


  return (
    <>
      <section>
        <div className="flex items-center mb-5 justify-end">
          <PriorityFilterTask />
        </div>
        <TasksTable tasks={myTasks} />
      </section>
    </>
  );
};

export default Tasks;
