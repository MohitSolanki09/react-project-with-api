import React, { useMemo } from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const AboutHeroSection = ({ fields }) => {
    const sanitizedData = useMemo(() => {
        if (!fields) return null;

        const heading1 = sanitize(fields.heading_1 || "");
        const heading2 = sanitize(fields.heading_2 || "");
        const description = sanitize(fields.description || "");
        const stats = Array.isArray(fields.stats)
            ? fields.stats
                .map((stat) => ({
                    number: sanitize(stat?.number || ""),
                    label: sanitize(stat?.label || ""),
                }))
                .filter((stat) => stat.number || stat.label)
            : [];

        const hasContent = heading1 || heading2 || description || stats.length > 0;
        if (!hasContent) return null;

        return { heading1, heading2, description, stats };
    }, [fields]);

    if (!sanitizedData) return null;

    const { heading1, heading2, description, stats } = sanitizedData;
    const imageUrl = fields?.background_image?.url || "";
    const sectionStyle = imageUrl
        ? {
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
        }
        : {};

    return (
        <section className="about_hero">
            <div className="canvas" id="about-canvas">
                <div className="about_hero_image" style={sectionStyle}>
                    <div className="overlay-content">
                        {heading1 && <h2>{heading1}</h2>}
                        {heading2 && <h2>{heading2}</h2>}
                        {description && <p>{description}</p>}
                    </div>
                </div>

                {stats.length > 0 && (
                    <div className="stats-box">
                        {stats.map((stat, index) => (
                            <React.Fragment key={`stat-${index}`}>
                                <div className="stat-item">
                                    {stat.number && <h3>{stat.number}</h3>}
                                    {stat.label && <p>{stat.label}</p>}
                                </div>
                                {index < stats.length - 1 && (
                                    <div className={`divider${index === 2 ? " third" : ""}`} id={index === 2 ? "third" : undefined}></div>
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default AboutHeroSection;

