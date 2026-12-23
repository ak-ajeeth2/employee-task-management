import api from './api'

//Dashboard
export const getDashboardStatus = async ()=>{
    const response = await api.get("/task/dashboard");
    return response.data;
};

//Tasks
export const getAllTasks = async (params = {}, signal) => {
  const response = await api.get("/task", { params, signal });
  return response.data;
};
export const getMyTasks = async (params = {}, signal) => {
  const response = await api.get("/task/my-tasks", { params, signal });
  return response.data;
};
export const getTaskById = async (id) => {
  const response = await api.get(`/task/${id}`);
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

export const addTaskComment = async (id, text) => {
  const response = await api.post(`/task/${id}/comments`, { text });
  return response.data;
};