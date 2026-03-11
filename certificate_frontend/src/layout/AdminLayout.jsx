import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const AdminLayout = ({children})=>{

return(

<div className="admin-layout">

<Sidebar/>

<div className="main-content">

<Navbar/>

<div className="page-content">
{children}
</div>

</div>

</div>

);

};

export default AdminLayout;
