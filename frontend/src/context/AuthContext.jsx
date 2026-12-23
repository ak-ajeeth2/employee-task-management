
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext();

// ==========================================
// NORMALIZE USER ID
// ==========================================

const normalizeUser = (userData) => {
  if (!userData || typeof userData !== "object") {
    return null;
  }

  const id = userData._id || userData.id;

  if (!id) return null;

  return {
    ...userData,
    id,
    _id: id,
  };
};

// ==========================================
// RESTORE STORED USER
// ==========================================

const getStoredUser = () => {
  try {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      return null;
    }

    return normalizeUser(JSON.parse(storedUser));
  } catch (error) {
    console.error("Failed to restore user:", error);
    return null;
  }
};

// ==========================================
// AUTHENTICATION PROVIDER
// ==========================================

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);

  const loading = false;

  // Synchronize restored authentication data
  useEffect(() => {
    if (user) {
      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  }, [user]);

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
  }, []);

  // ==========================================
  // LOGIN
  // ==========================================

  const login = useCallback((token, userData) => {
    const normalizedUser = normalizeUser(userData);

    if (!token || !normalizedUser) {
      throw new Error("Invalid authentication data");
    }

    localStorage.setItem("token", token);

    localStorage.setItem(
      "user",
      JSON.stringify(normalizedUser)
    );

    setUser(normalizedUser);
  }, []);

  // ==========================================
  // UPDATE USER PROFILE
  // ==========================================

  const updateUser = useCallback((updatedData) => {
    if (!updatedData) return;

    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) return;

    let currentUser;

    try {
      currentUser = normalizeUser(
        JSON.parse(storedUser)
      );
    } catch (error) {
      console.error("Failed to read stored user:", error);
      return;
    }

    if (!currentUser) return;

    const updatedId =
      updatedData._id || updatedData.id;

    // Prevent updating a different user's session

    if (
      updatedId &&
      updatedId !== currentUser.id
    ) {
      return;
    }

    const updatedUser = {
      ...currentUser,
      name: updatedData.name ?? currentUser.name,
      email: updatedData.email ?? currentUser.email,
    };

    localStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);
  }, []);

  // ==========================================
  // AUTHENTICATION CONTEXT VALUE
  // ==========================================

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      updateUser,
    }),
    [user, loading, login, logout, updateUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
