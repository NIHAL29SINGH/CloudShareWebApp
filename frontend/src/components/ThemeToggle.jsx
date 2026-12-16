import {Moon, Sun} from "lucide-react";
import useTheme from "../hooks/useTheme.js";

const ThemeToggle = ({className = ""}) => {
    const {theme, toggleTheme} = useTheme();
    const isDark = theme === "dark";

    return (
        <button
            type="button"
            onClick={toggleTheme}
            role="switch"
            aria-label="Dark mode"
            aria-checked={isDark}
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
            className={`soft-button inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs font-bold text-slate-700 shadow-sm hover:border-violet-200 hover:bg-violet-50 ${className}`}
        >
            {isDark ? <Moon size={15} className="text-violet-600" /> : <Sun size={15} className="text-amber-500" />}
            <span className={`theme-toggle-track ${isDark ? "is-dark" : ""}`}>
                <span className="theme-toggle-thumb" />
            </span>
            <span className="hidden sm:inline">{isDark ? "Dark" : "Light"}</span>
        </button>
    );
};

export default ThemeToggle;
