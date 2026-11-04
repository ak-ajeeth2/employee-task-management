import api from './api'

//Dashboard
export const getDashboardStatus = async ()=>{
    const response = await api.get("/task/dashboard");
    return response.data;
};

//Tasks
export const getAllTasks = async ()=>{
    const response = await api.get("/task");
    return response.data;
};
export const getMyTasks = async () => {
  const response = await api.get("/task/my-tasks");
  return response.data;
};

//CRUD
export const createTask = async (taskData) => {
  const response = await api.post("/task", taskData);
  return response.data;
};

export const updateTask = async (id, taskData) => {
  const response = await api.put(`/task/${id}`, taskData);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/task/${id}`);
  return response.data;
};

//Employee
export const updateTaskStatus = async (id, status) => {
  const response = await api.patch(`/task/${id}/status`, {
    status,
  });

  return response.data;
};