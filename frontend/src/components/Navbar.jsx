import {useContext, useEffect, useState} from "react";
import {Cloud, Menu, X} from "lucide-react";
import {Link} from "react-router-dom";
import {SignedIn, UserButton} from "@clerk/clerk-react";
import SideMenu from "./SideMenu.jsx";
import CreditsDisplay from "./CreditsDisplay.jsx";
import {UserCreditsContext} from "../context/UserCreditsContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const Navbar = ({activeMenu}) => {
    const [openSideMenu, setOpenSideMenu] = useState(false);
    const {credits, fetchUserCredits} = useContext(UserCreditsContext);

    useEffect(() => {
        fetchUserCredits();
    }, [fetchUserCredits]);

    return (
        <header className="flex h-[72px] items-center justify-between gap-5 border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur-xl sm:px-7 sticky top-0 z-30">
            {/* Left side - menu button and title*/}
            <div className="flex items-center gap-5">
                <button
                    type="button"
                    aria-label={openSideMenu ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={openSideMenu}
                    onClick={() => setOpenSideMenu(!openSideMenu)}
                    className="block rounded-xl p-2 text-slate-600 transition-colors hover:bg-violet-50 hover:text-violet-700 lg:hidden">
                    {openSideMenu ? (
                        <X className="text-2xl" />
                    ): (
                        <Menu className="text-2xl" />
                    )}
                </button>

                <div className="flex items-center gap-2">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-500 text-white shadow-lg shadow-violet-500/20">
                        <Cloud size={21} strokeWidth={2.2} />
                    </span>
                    <span className="truncate text-lg font-bold tracking-tight text-slate-900">Cloud<span className="text-violet-700">Share</span></span>
                </div>
            </div>

            {/* Right side - credits and user button*/}
            <SignedIn>
                <div className="flex items-center gap-3 sm:gap-5">
                    <ThemeToggle />
                    <Link to="/subscriptions">
                        <CreditsDisplay credits={credits} />
                    </Link>
                    <div className="relative rounded-full ring-4 ring-violet-50">
                        <UserButton />
                    </div>
                </div>
            </SignedIn>

            {/* Mobile side menu */}
            {openSideMenu && (
                <div className="fixed left-0 right-0 top-[72px] z-20 border-b border-slate-200 bg-white shadow-xl shadow-slate-900/5 lg:hidden">
                    {/* Side menu bar */}
                    <SideMenu activeMenu={activeMenu} onNavigate={() => setOpenSideMenu(false)} />
                </div>
            )}
        </header>
    )
}

export default Navbar;