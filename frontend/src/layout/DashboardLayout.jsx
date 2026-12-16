import {useUser} from "@clerk/clerk-react";
import Navbar from "../components/Navbar.jsx";
import SideMenu from "../components/SideMenu.jsx";

const DashboardLayout = ({children, activeMenu}) => {
    const {user} = useUser();
    return (
        <div className="min-h-screen">
            {/* Navbar component goes here*/}
            <Navbar activeMenu={activeMenu}/>
            {user && (
                <div className="dashboard-shell flex">
                    <div className="max-[1080px]:hidden shrink-0">
                        {/* Sidemenu goes here */}
                        <SideMenu activeMenu={activeMenu}/>
                    </div>
                    <main className="dashboard-content min-w-0 grow px-4 py-6 sm:px-7 lg:px-10 lg:py-9">{children}</main>
                </div>
            )}
        </div>
    )
}

export default DashboardLayout;