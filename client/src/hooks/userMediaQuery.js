import { useEffect, useState } from "react"

// This tells the app whether the screen is desktop-sized (640px or wider)

const useMediaQuery = query => {
    const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

    useEffect(() => {
        const media = window.matchMedia(query);
        const onChange = e => setMatches(e.matches);
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, [query]);

    return matches;
}

export default useMediaQuery