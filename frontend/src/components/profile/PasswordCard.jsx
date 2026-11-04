import { useState } from "react";
import { changePassword } from "../../services/userService";
import { toast } from "react-toastify";
import { FaLock } from "react-icons/fa";

function PasswordCard(){
    const [showPassword, setShowPassword] = useState(false);
const [loading, setLoading] = useState(false);
const [form,setForm]=useState({

currentPassword:"",
newPassword:"",
confirmPassword:""

});

const handleChange=(e)=>{

setForm({

...form,

[e.target.name]:e.target.value

})

}

const handleSubmit=async(e)=>{

e.preventDefault();

if (
  !form.currentPassword ||
  !form.newPassword ||
  !form.confirmPassword
) {
  return toast.error("Please fill all fields");
} 

if(form.newPassword!==form.confirmPassword){

return toast.error("Passwords do not match");

}
if (form.newPassword.length < 6) {
  return toast.error(
    "Password must be at least 6 characters"
  );
} 
if (
  form.currentPassword === form.newPassword
) {
  return toast.error(
    "New password must be different from current password"
  );
}
 setLoading(true);

try{

const data=await changePassword({

currentPassword:form.currentPassword,

newPassword:form.newPassword

});

toast.success(data.message);

setForm({

currentPassword:"",
newPassword:"",
confirmPassword:""

});

} catch (error) {
    toast.error(
      error.response?.data?.message ||
      "Failed to change password"
    );
  } finally {
    setLoading(false);
  }
}

return(

    <div className="profile-card">

        <h2><FaLock /> Change Password</h2>

        <form onSubmit={handleSubmit}>
        <label>Current Password</label>
        <input type={showPassword ? "text" : "password"}
        name="currentPassword" placeholder="Current Password"
        value={form.currentPassword} onChange={handleChange} />

        <label>New Password</label>
        <input type={showPassword ? "text" : "password"}
        name="newPassword" placeholder="New Password"
        value={form.newPassword}onChange={handleChange}  />

        <label>Confirm Password</label>
        <input type={showPassword ? "text" : "password"}
        name="confirmPassword" placeholder="Confirm Password" 
        value={form.confirmPassword} onChange={handleChange}/>

        <button  type="submit" disabled={loading}>33
        {loading ? "Changing..." : "Change Password"}
        </button>

        </form>

    </div>

)

}

export default PasswordCard;