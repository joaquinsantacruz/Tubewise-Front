import { useContext } from "react";
import { TemplateTasksContext } from "../contexts/TemplateTasksContext";

export const useTemplateTasks = () => {
  const context = useContext(TemplateTasksContext);
  if (!context) {
    throw new Error("useTemplateTasks must be used within a TemplateTasksProvider");
  }
  return context;
};