import { useState,useEffect } from "react";
import { updateProfile } from "../../services/userService";
import { toast } from "react-toastify";
import { FaUserCircle } from "react-icons/fa";

function ProfileCard({user,refresh}){
const [loading, setLoading] = useState(false);
const [form, setForm] = useState({
  name: "",
  email: "",
});

useEffect(() => {
  if (user) {
    setForm({
      name: user.name,
      email: user.email,
    });
  }
}, [user]);

    const handleChange=(e)=>{

    setForm({

    ...form,

    [e.target.name]:e.target.value

    })

    }

    const handleSubmit=async(e)=>{

    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
    toast.error("All fields are required");
    return;
    } 

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
    toast.error("Enter a valid email address");
    return;
    }

    setLoading(true);

    try{

    const data=await updateProfile(form);

    toast.success(data.message);

    refresh();

    }catch (error) {
    toast.error(
      error.response?.data?.message ||
      "Failed to update profile"
    );
  } finally {
    setLoading(false);
  }
    }

return(

    <div className="profile-card">

        <h2><FaUserCircle /> Profile Information</h2>

        <form onSubmit={handleSubmit} autoComplete="off">

            <label>Name</label>
            <input name="name" value={form.name} onChange={handleChange}/>

            <label>Email</label>
            <input name="email" value={form.email} onChange={handleChange}/>

            <label>Role</label>
            <input value={user.role} disabled/>

            <label>Joined</label>

            <input value={user.createdAt
            ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                })
            : "-"} disabled />

            <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
            </button>

        </form>

    </div>

)

}

export default ProfileCard;