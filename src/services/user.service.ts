import axios from './axios.init.service'

export const user_info = async (id:number | string) => {
  const response = await axios.get(`/users/${id}`);

  console.log(response);

  return response;
};
