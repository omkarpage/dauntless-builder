import { useEffect, useState } from "react";

export const useIsMobile = (): boolean => {
    const [isMobile, setIsMobile] = useState(
        () => typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches,
    );

    useEffect(() => {
        const query = window.matchMedia("(max-width: 768px)");
        const onChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
        query.addEventListener("change", onChange);
        return () => query.removeEventListener("change", onChange);
    }, []);

    return isMobile;
};

export default useIsMobile;