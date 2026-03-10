import * as yup from 'yup';

export const resetPassowrdSchema = yup.object().shape({
  password: yup.string().min(6, 'Password must be at least 6 characters long').required('Password is required')
});