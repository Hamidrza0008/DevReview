"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const ThemeContext = createContext();
const STORAGE_KEY = "devreview-theme";

const safeGetTheme = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const safeSetTheme = (value) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // ignore storage errors in restricted contexts
  }
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState("light");
  const hydratedRef = useRef(false);

  useEffect(() => {
    const id = setTimeout(() => {
      const stored = safeGetTheme();
      const initial = stored || (document.documentElement.classList.contains("dark") ? "dark" : "light");
      hydratedRef.current = true;
      setTheme(initial);
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    safeSetTheme(theme);
  }, [theme]);



  const toggleTheme = (originEvent) => {
    const next = theme === "dark" ? "light" : "dark";

    const applyTheme = () => {
      document.documentElement.classList.toggle("dark", next === "dark");
      safeSetTheme(next);
      setTheme(next);
    };

    const supportsViewTransition =
      typeof document !== "undefined" &&
      typeof document.startViewTransition === "function" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!supportsViewTransition) {
      applyTheme();
      return;
    }

    const x = originEvent?.clientX ?? window.innerWidth / 2;
    const y = originEvent?.clientY ?? window.innerHeight / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      flushSync(applyTheme);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: "ease-in-out",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
