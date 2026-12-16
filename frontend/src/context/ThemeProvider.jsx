import {useCallback, useLayoutEffect, useMemo, useState} from "react";
import {ThemeContext} from "./ThemeContext.js";

const getInitialTheme = () => {
    const savedTheme = window.localStorage.getItem("cloudshare-theme");
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const ThemeProvider = ({children}) => {
    const [theme, setTheme] = useState(getInitialTheme);

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = theme;
        window.localStorage.setItem("cloudshare-theme", theme);
    }, [theme]);

    const toggleTheme = useCallback(() => {
        setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark");
    }, []);

    const value = useMemo(() => ({theme, toggleTheme}), [theme, toggleTheme]);

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export default ThemeProvider;
