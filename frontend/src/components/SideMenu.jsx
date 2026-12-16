import {useUser} from "@clerk/clerk-react";
import {Cloud, User} from "lucide-react";
import {SIDE_MENU_DATA} from "../assets/data.js";
import {useNavigate} from "react-router-dom";

const SideMenu = ({activeMenu, onNavigate}) => {
    const {user} = useUser();
    const navigate = useNavigate();
    return (
        <aside className="sticky top-[72px] z-20 h-[calc(100vh-72px)] w-[260px] border-r border-slate-200/70 bg-white/80 p-5 backdrop-blur-xl max-[1080px]:static max-[1080px]:h-auto max-[1080px]:w-full max-[1080px]:border-r-0 max-[1080px]:p-4">

            <div className="relative mb-8 mt-3 overflow-hidden rounded-3xl bg-gradient-to-br from-[#211d4d] via-[#30296f] to-[#5b4cb3] px-4 py-6 text-center text-white shadow-xl shadow-indigo-950/10">
                <div className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full bg-violet-300/20 blur-2xl" />
                {user?.imageUrl ? (
                    <img src={user?.imageUrl || ""} alt="Profile image" className="mx-auto h-16 w-16 rounded-full border-2 border-white/50 bg-slate-400 object-cover shadow-lg" />
                ): (
                    <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white/10"><User className="h-7 w-7" /></span>
                )}
                <h5 className="mt-3 truncate text-sm font-semibold leading-6">
                    {user?.fullName || "Your workspace"}
                </h5>
                <p className="mt-0.5 text-xs text-indigo-100/80">Personal cloud space</p>
            </div>

            {SIDE_MENU_DATA.map((item, index) => (
                <button
                    key={`menu_${index}`}
                    type="button"
                    aria-current={activeMenu === item.label ? "page" : undefined}
                    className={`mb-2 flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm transition-all duration-200 ${activeMenu === item.label ? "bg-violet-600 font-semibold text-white shadow-lg shadow-violet-600/20" : "text-slate-500 hover:bg-violet-50 hover:text-violet-800"}`}
                    onClick={() => {
                        navigate(item.path);
                        onNavigate?.();
                    }}
                >
                    <item.icon className={`h-[18px] w-[18px] ${activeMenu === item.label ? "text-white" : "text-slate-400"}`} />
                    {item.label}
                </button>
            ))}
            <div className="absolute bottom-6 left-5 right-5 flex items-center gap-2 rounded-2xl border border-violet-100 bg-violet-50/70 px-3 py-3 text-xs text-violet-900/70 max-[1080px]:hidden">
                <Cloud size={16} className="shrink-0 text-violet-600" />
                <span>Your files, everywhere.</span>
            </div>
        </aside>

    )
}

export default SideMenu;