import api from "./api";

// ===============================
// Employee / User APIs
// ===============================

// Get All Users
export const getAllUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

// Get User By ID
export const getUserById = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

// Create Employee
export const createUser = async (userData) => {
  const response = await api.post("/users", userData);
  return response.data;
};

// Update Employee
export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

// Delete Employee
export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};


// ===============================
// Profile APIs
// ===============================

// Get Logged-in User Profile
export const getProfile = async () => {
  const response = await api.get("/users/profile");
  return response.data;
};

// Update Logged-in User Profile
export const updateProfile = async (profileData) => {
  const response = await api.put(
    "/users/profile",
    profileData
  );

  return response.data;
};


// ===============================
// Password APIs
// ===============================

// Change Password
export const changePassword = async (passwordData) => {
  const response = await api.patch(
    "/users/change-password",
    passwordData
  );

  return response.data;
};