import { useEffect, useState } from "react";
import { createUser, updateUser } from "../../services/userService";
import { toast } from "react-toastify";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "employee",
};

function EmployeeForm({
  user,
  onUserCreated,
  clearSelectedUser,
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  // Populate form for Edit / reset form for Create
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        password: "",
        role: user.role || "employee",
      });
    } else {
      setFormData(initialForm);
    }
  }, [user]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password.trim();

    // -------------------------
    // Validation
    // -------------------------

    if (!name || !email) {
      toast.error("Name and email are required");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    // Password validation only when creating
    if (!user) {
      if (!password) {
        toast.error("Password is required");
        return;
      }

      if (password.length < 6) {
        toast.error("Password must be at least 6 characters");
        return;
      }
    }

    setLoading(true);

    try {
      // -------------------------
      // Edit Employee
      // -------------------------

      if (user) {
        const payload = {
          name,
          email,
          role: formData.role,
        };

        const data = await updateUser(user._id, payload);

        toast.success(
          data.message || "Employee updated successfully"
        );
      }

      // -------------------------
      // Create Employee
      // -------------------------

      else {
        const payload = {
          name,
          email,
          password,
          role: formData.role,
        };

        const data = await createUser(payload);

        toast.success(
          data.message || "Employee created successfully"
        );
      }

      // Reset form
      setFormData(initialForm);

      // Clear selected employee
      clearSelectedUser();

      // Refresh employee list and close modal
      onUserCreated();

    } catch (error) {
      console.error("Employee Save Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="task-form"
      onSubmit={handleSubmit}
    >

      {/* Employee Name */}
      <div className="form-group">
        <label htmlFor="employee-name">
          Employee Name
        </label>

        <input
          id="employee-name"
          autoFocus
          type="text"
          name="name"
          placeholder="Employee Name"
          value={formData.name}
          onChange={handleChange}
          disabled={loading}
          required
        />
      </div>


      {/* Email */}
      <div className="form-group">
        <label htmlFor="employee-email">
          Email Address
        </label>

        <input
          id="employee-email"
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          disabled={loading}
          required
        />
      </div>


      {/* Password - Create Only */}
      {!user && (
        <div className="form-group">
          <label htmlFor="employee-password">
            Password
          </label>

          <input
            id="employee-password"
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
            minLength={6}
            required
          />

          <small>
            Password must be at least 6 characters.
          </small>
        </div>
      )}


      {/* Role */}
      <div className="form-group">
        <label htmlFor="employee-role">
          Role
        </label>

        <select
          id="employee-role"
          name="role"
          value={formData.role}
          onChange={handleChange}
          disabled={loading}
        >
          <option value="employee">
            Employee
          </option>

          <option value="admin">
            Admin
          </option>
        </select>
      </div>


      {/* Submit */}
      <div className="form-btn-container">
        <button
          type="submit"
          className="submit-btn"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : user
            ? "Update Employee"
            : "Create Employee"}
        </button>
      </div>

    </form>
  );
}

export default EmployeeForm;