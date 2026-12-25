"use client";

import { useEffect, useState } from "react";

export default function DateComponent() {
    // Start with null so the server render and the first client render match.
    // The real date depends on the moment and on the browser's timezone/locale,
    // so it is only set after mount.
    const [currentDate, setCurrentDate] = useState(null);

    useEffect(() => {
        const update = () => setCurrentDate(new Date().toLocaleString());
        const timeout = setTimeout(update, 0);
        const interval = setInterval(update, 1000);
        return () => {
            clearTimeout(timeout);
            clearInterval(interval);
        };
    }, []);

    return (
        <div>
            <p>Current Date and Time Client Side: {currentDate ?? "…"}</p>
        </div>
    );
}
