import * as yup from "yup";

// Schema that properly matches the optional TypeScript type
export const assignTaskSchema = yup.object().shape({
  task: yup.string().required("Task is required"),
  project: yup.string().required("Project is required"),
  collaborator: yup.number().required("Collaborator selection is required"),
  instructions: yup.string().optional().default(""),
});
