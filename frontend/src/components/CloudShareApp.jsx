import {ClerkProvider} from "@clerk/clerk-react";
import App from "../App.jsx";
import useTheme from "../hooks/useTheme.js";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const CloudShareApp = () => {
    const {theme} = useTheme();
    const isDark = theme === "dark";

    return (
        <ClerkProvider
            publishableKey={clerkPubKey}
            appearance={{
                variables: {
                    colorPrimary: isDark ? "#8b7bff" : "#6657e8",
                    colorBackground: isDark ? "#171a2a" : "#ffffff",
                    colorText: isDark ? "#f5f3ff" : "#1d1b32",
                    colorInputBackground: isDark ? "#25283d" : "#f7f6fc",
                    colorInputText: isDark ? "#f8fafc" : "#1d1b32",
                    borderRadius: "1rem",
                    fontFamily: "Urbanist, sans-serif",
                },
                elements: {
                    card: `shadow-2xl border ${isDark ? "border-slate-700" : "border-violet-100"} rounded-3xl`,
                    headerTitle: "font-bold tracking-tight",
                    headerSubtitle: isDark ? "text-slate-400" : "text-slate-500",
                    formFieldInput: `rounded-xl ${isDark ? "border-slate-700" : "border-slate-200"} focus:border-violet-400 focus:ring-violet-200`,
                    formButtonPrimary: "rounded-xl shadow-lg shadow-violet-500/20 hover:bg-violet-700",
                    socialButtonsBlockButton: `rounded-xl ${isDark ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-violet-50"}`,
                    footerActionLink: "text-violet-700 hover:text-violet-900",
                },
            }}
        >
            <App />
        </ClerkProvider>
    );
};

export default CloudShareApp;
