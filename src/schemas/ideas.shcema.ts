import * as yup from "yup";

export const ideaCreateSchema = yup.object().shape({
  title: yup.string().required("Title is required"),

  summary: yup.string().default(""),

  priority_id: yup
    .number()
    .min(1, "Please select a valid priority")
    .required("Priority is required"),

  categories: yup
    .array()
    .of(yup.string().defined())
    .default([]),

  channel_id: yup.number().required("Channel is required"),
});
