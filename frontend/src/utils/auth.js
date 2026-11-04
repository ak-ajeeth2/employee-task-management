export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export const isAdmin = () => {
  return getCurrentUser()?.role === "admin";
};

export const isEmployee = () => {
  return getCurrentUser()?.role === "employee";
};