import React from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const AudioTourHeroSection = ({ fields }) => {
    if (!fields) return null;

    const heading = sanitize(fields.heading);
    const description = sanitize(fields.description);
    const stats = Array.isArray(fields.stats) ? fields.stats : [];
    const backgroundImage = fields.background_image?.url || fields.background_image?.sizes?.['2048x2048'] || fields.background_image?.sizes?.large || fields.background_image?.sizes?.['1536x1536'] || null;

    // Get icon URL from API response
    const getIconUrl = (icon) => {
        if (!icon) return null;
        return icon.url || icon.sizes?.['2048x2048'] || icon.sizes?.large || icon.sizes?.['1536x1536'] || null;
    };

    if (!heading && !description && !stats.length) return null;

    return (
        <section className="audio_tour_hero aos-fade-up aos-hero">
            <div className="canvas" id="audio-tour-canvas">
                {/* Hero Image + Overlay */}
                <div className="audio_tour_hero_image" style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}>
                    <div className="audio_tour_overlay">
                        <div className="container">
                            <div className="overlay-content">
                                {heading && <h2>{heading}</h2>}
                                {description && <p>{description}</p>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Box */}
                {stats.length > 0 && (
                    <div className="stats-box audio-tour-stats">
                        {stats.map((stat, index) => {
                            const iconUrl = getIconUrl(stat.icon);
                            const text = sanitize(stat.text);
                            
                            if (!iconUrl && !text) return null;

                            return (
                                <React.Fragment key={index}>
                                    {index > 0 && <div className="divider"></div>}
                                    <div className="stat-item">
                                        {iconUrl && (
                                            <div className="info-item-img">
                                                <img src={iconUrl} alt={stat.icon?.alt || "Icon"} />
                                            </div>
                                        )}
                                        {text && <p>{text}</p>}
                                    </div>
                                </React.Fragment>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default AudioTourHeroSection;

