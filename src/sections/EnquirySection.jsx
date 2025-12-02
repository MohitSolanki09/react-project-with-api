import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

// Helper to check if URL is internal
const isInternalUrl = (url) => {
    if (!url || typeof url !== "string") return false;
    const trimmed = url.trim();
    if (trimmed.startsWith("/")) return true;
    if (trimmed.startsWith("mailto:") || trimmed.startsWith("tel:")) return false;
    try {
        const urlObj = new URL(trimmed, window.location.origin);
        return urlObj.origin === window.location.origin;
    } catch {
        return false;
    }
};

const EnquirySection = ({ fields }) => {
    const navigate = useNavigate();
    const sanitizedData = useMemo(() => {
        if (!fields) return null;

        const heading = sanitize(fields.heading || "");
        const description = sanitize(fields.description || "");
        const buttonText = sanitize(fields.button_text || "");
        const buttonUrl = sanitize(fields.button_url || "");

        const hasContent = heading || description || (buttonText && buttonUrl);
        if (!hasContent) return null;

        return {
            heading,
            description,
            buttonText,
            buttonUrl,
        };
    }, [fields]);

    if (!sanitizedData) return null;

    const { heading, description, buttonText, buttonUrl } = sanitizedData;

    const ArrowIcon = () => (
        <svg
            width="12"
            height="12"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M0.800781 12.8L12.8008 0.800049M12.8008 0.800049H3.80078M12.8008 0.800049V9.80005"
                stroke="black"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );

    return (
        <section className="enquiry-section2 container">
            <div className="enquiry_inner">
                <div className="enquiry-content">
                    {heading && <h2>{heading}</h2>}
                    {description && <p>{description}</p>}

                    {buttonText && buttonUrl && (
                        <button
                            className="cta-btn"
                            onClick={() => {
                                if (isInternalUrl(buttonUrl)) {
                                    navigate(buttonUrl);
                                } else {
                                    window.location.href = buttonUrl;
                                }
                            }}
                        >
                            {buttonText}{" "}
                            <span>
                                <ArrowIcon />
                            </span>
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};

export default EnquirySection;

