import React, { useMemo } from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const SimpleBannerSection = ({ fields }) => {
    const sanitizedData = useMemo(() => {
        if (!fields) return null;

        const title = sanitize(fields.title || "");

        if (!title) return null;

        return { title };
    }, [fields]);

    if (!sanitizedData) return null;

    const { title } = sanitizedData;

    return (

        <div className="kbyg-hero-inner">
            <div className="kbyg-hero">
                <h2>{title}</h2>
            </div>
        </div>
    );
};

export default SimpleBannerSection;

