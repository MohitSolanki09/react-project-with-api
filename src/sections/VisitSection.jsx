import React, { useMemo } from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const sanitizeImage = (image) => {
    if (!image) return null;
    const url = sanitize(image?.url || "");
    if (!url) return null;
    return { url, alt: sanitize(image?.alt || "") };
};

const VisitSection = ({ fields }) => {
    const sanitizedData = useMemo(() => {
        if (!fields) return null;

        const eyebrow = sanitize(fields.eyebrow || "");
        const heading = sanitize(fields.heading || "");
        const mapImage = sanitizeImage(fields.map_image);
        const mapImageMobile = sanitizeImage(fields.map_image_mobile);
        const mapUrl = sanitize(fields.map_url || "");

        const hasContent = eyebrow || heading || mapImage || mapImageMobile || mapUrl;
        if (!hasContent) return null;

        return {
            eyebrow,
            heading,
            mapImage,
            mapImageMobile,
            mapUrl,
        };
    }, [fields]);

    if (!sanitizedData) return null;

    const { eyebrow, heading, mapImage, mapImageMobile, mapUrl } = sanitizedData;

    return (
        <section className="visit-section">
            <div className="canvas">
                <div className="visit-section-inner">
                    {/* HEADINGS */}
                    {(eyebrow || heading) && (
                        <div className="visit-sec-head">
                            {eyebrow && <p className="small-heading">{eyebrow}</p>}
                            {heading && <h2 className="main-heading">{heading}</h2>}
                        </div>
                    )}

                    {/* MAP */}
                    {(mapImage || mapImageMobile || mapUrl) && (
                        <div className="map-wrapper">
                            {mapUrl ? (
                                <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                                    {(mapImage || mapImageMobile) && (
                                        <picture>
                                            {mapImageMobile && (
                                                <source
                                                    media="(max-width: 767px)"
                                                    srcSet={mapImageMobile.url}
                                                />
                                            )}
                                            {mapImage && (
                                                <img
                                                    src={mapImage.url}
                                                    alt={mapImage.alt || "Hours Map"}
                                                />
                                            )}
                                        </picture>
                                    )}
                                </a>
                            ) : (
                                (mapImage || mapImageMobile) && (
                                    <picture>
                                        {mapImageMobile && (
                                            <source
                                                media="(max-width: 767px)"
                                                srcSet={mapImageMobile.url}
                                            />
                                        )}
                                        {mapImage && (
                                            <img
                                                src={mapImage.url}
                                                alt={mapImage.alt || "Hours Map"}
                                            />
                                        )}
                                    </picture>
                                )
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default VisitSection;

