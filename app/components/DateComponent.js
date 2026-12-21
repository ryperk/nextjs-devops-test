"use client";

export default function DateComponent() {
    const currentDate = new Date().toLocaleString();
    return (
        <div>
            <p>Current Date and Time: {currentDate}</p>
        </div>
    );
}