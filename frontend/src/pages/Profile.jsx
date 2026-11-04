import { useEffect, useState } from "react";
import MainLayout from "../components/layout/MainLayout";
import ProfileCard from "../components/profile/ProfileCard";
import PasswordCard from "../components/profile/PasswordCard";
import { getProfile } from "../services/userService";
import { toast } from "react-toastify";

function Profile() {

  const [user,setUser]=useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
      fetchProfile();
  },[]);

  const fetchProfile=async()=>{
      try{
          const data=await getProfile();
          setUser(data.user);
      }catch(error){
          toast.error(error.response?.data?.message ||
  "Failed to load profile");
      } finally {
        setLoading(false);
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <h3>Loading...</h3>
      </MainLayout>
    );
  }

    if (!loading && !user) {
    return (
        <MainLayout>
        <h3>User not found</h3>
        </MainLayout>
    );
    }
  return(

      <MainLayout>
          <h1 className="page-title"> My Profile</h1>
          <ProfileCard user={user} refresh={fetchProfile}/>
          <PasswordCard/>
      </MainLayout>
  )
};

export default Profile;