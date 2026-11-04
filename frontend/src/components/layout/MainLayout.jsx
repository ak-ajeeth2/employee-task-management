import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const MainLayout = ({ children }) => {
  return (
    <div className="app-layout">

      <Sidebar />

      <div className="content-wrapper">

        <Navbar />

        <main className="page-content">
          {children}
        </main>

      </div>

    </div>
  );
};

export default MainLayout;