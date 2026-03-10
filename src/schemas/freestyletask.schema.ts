import * as Yup from "yup";

export const freestyleSchema = Yup.object({
  task: Yup.string()
    .required("Task is required")
    .min(3, "Task must be at least 3 characters"),

  collaborator: Yup.number()
    .required("Collaborator is required")
    .typeError("Collaborator must be a number"),

  deadline: Yup.date()
    .transform((_, originalValue) =>
      originalValue === "" ? null : new Date(originalValue)
    )
    .nullable()
    .defined(),

  instructions: Yup.string()
    .default("")
    .notRequired(), 
});
