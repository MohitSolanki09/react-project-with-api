import React, { useMemo, useEffect, useRef } from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const sanitizeImage = (image) => {
    if (!image) return null;
    const url = sanitize(image?.url || "");
    if (!url) return null;
    return { url, alt: sanitize(image?.alt || "") };
};

const TwoColumnFaqSection = ({ fields }) => {
    const detailsRefs = useRef([]);

    const sanitizedData = useMemo(() => {
        if (!fields) return null;

        const sectionTitle = sanitize(fields.section_title || "");
        const sectionSubtitle = sanitize(fields.section_subtitle || "");
        const image = sanitizeImage(fields.image);

        const faqItems = Array.isArray(fields.faq_items)
            ? fields.faq_items
                  .map((item) => {
                      if (!item) return null;

                      const faqIcon = sanitizeImage(item.faq_icon);
                      const faqTitle = sanitize(item.faq_title || "");
                      const faqSubtitle = sanitize(item.faq_subtitle || "");
                      const faqContent = sanitize(item.faq_content || "");

                      if (!faqTitle || !faqContent) return null;

                      return {
                          icon: faqIcon,
                          title: faqTitle,
                          subtitle: faqSubtitle,
                          content: faqContent,
                      };
                  })
                  .filter(Boolean)
            : [];

        const hasContent = sectionTitle || sectionSubtitle || faqItems.length > 0 || image;
        if (!hasContent) return null;

        return {
            sectionTitle,
            sectionSubtitle,
            image,
            faqItems,
        };
    }, [fields]);

    // Handle accordion behavior: close others when one opens
    useEffect(() => {
        if (!sanitizedData || !sanitizedData.faqItems || sanitizedData.faqItems.length === 0) return;

        let handleToggle = null;

        // Wait for DOM to update before attaching listeners
        const timer = setTimeout(() => {
            handleToggle = (event) => {
                const currentDetails = event.target;
                if (currentDetails.open) {
                    // Close all other details elements
                    detailsRefs.current.forEach((details) => {
                        if (details && details !== currentDetails && details.open) {
                            details.open = false;
                        }
                    });
                }
            };

            // Add event listeners to all details elements
            detailsRefs.current.forEach((details) => {
                if (details && handleToggle) {
                    details.addEventListener("toggle", handleToggle);
                }
            });
        }, 100);

        // Cleanup
        return () => {
            clearTimeout(timer);
            if (handleToggle) {
                detailsRefs.current.forEach((details) => {
                    if (details) {
                        details.removeEventListener("toggle", handleToggle);
                    }
                });
            }
        };
    }, [sanitizedData]);

    if (!sanitizedData) return null;

    const { sectionTitle, sectionSubtitle, image, faqItems } = sanitizedData;

    return (
        <section className="know-section">
            <div className="know__inner">
                {/* LEFT COLUMN */}
                {(sectionTitle || sectionSubtitle || faqItems.length > 0) && (
                    <div className="know__left">
                        {sectionTitle && <h2 className="know__title">{sectionTitle}</h2>}
                        {sectionSubtitle && <p className="know__subtitle">{sectionSubtitle}</p>}

                        {faqItems.length > 0 && (
                            <div className="know__faq-list">
                                {faqItems.map((item, index) => (
                                    <div key={`faq-${index}`} className="know_faq-row">
                                        <details
                                            className={`know_faq-item ${index === 0 ? "faq-item--lead" : ""}`}
                                            open={index === 0}
                                            ref={(el) => {
                                                if (el) {
                                                    detailsRefs.current[index] = el;
                                                }
                                            }}
                                        >
                                            <summary className="know_faq-item_summary">
                                                {item.icon && (
                                                    <span className="know_faq-icon">
                                                        <img
                                                            src={item.icon.url}
                                                            alt={item.icon.alt || item.title}
                                                        />
                                                    </span>
                                                )}
                                                <span className="know_faq-heading">
                                                    {item.title && (
                                                        <span className="know_faq-heading_title">
                                                            {item.title}
                                                        </span>
                                                    )}
                                                    {item.subtitle && (
                                                        <span className="know_faq-heading_subtitle">
                                                            {item.subtitle}
                                                        </span>
                                                    )}
                                                </span>
                                            </summary>
                                            {item.content && (
                                                <div
                                                    className="know_faq-item_content"
                                                    dangerouslySetInnerHTML={{
                                                        __html: item.content,
                                                    }}
                                                />
                                            )}
                                        </details>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* RIGHT COLUMN – IMAGE */}
                {image && (
                    <div className="know__right">
                        <div className="know__image-wrap">
                            <img src={image.url} alt={image.alt || "Vancouver Lookout"} />
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default TwoColumnFaqSection;

