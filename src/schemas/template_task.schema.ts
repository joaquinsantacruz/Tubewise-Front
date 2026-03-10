import * as yup from "yup";
import type  { InferType } from "yup";


export const templateTaskCreateSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Task name is required"),

  template_id: yup
    .number()
    .typeError("Template ID must be a number")
    .required("Template ID is required"),

  default_collaborator_id: yup
    .number()
    .typeError("Collaborator must be a number")
    .nullable()
    .optional(),

  auto_assign: yup
    .boolean()
    .required("Auto-assign flag is required"),

  order: yup
    .number()
    .min(1, "Order must be at least 1")
    .required()
});

export const templateTaskUpdateSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Task name is required"),

  template_id: yup
    .number()
    .typeError("Template ID must be a number")
    .required("Template ID is required"),

  default_collaborator_id: yup
    .number()
    .typeError("Collaborator must be a number")
    .nullable()
    .optional(),

  auto_assign: yup
    .boolean()
    .optional(),

  order: yup
    .number()
    .min(1, "Order must be at least 1")
    .required()
});

export type TemplateTaskCreateFormValues = InferType<typeof templateTaskCreateSchema>;
export type TemplateTaskUpdateFormValues = InferType<typeof templateTaskUpdateSchema>;
