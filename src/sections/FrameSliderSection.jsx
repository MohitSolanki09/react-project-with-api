import React, { useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import arrowRightUp from "../assets/images/Home/Arrow Right Up.svg";

// Fallback images (same as original)
import mobileFrameFallback from "../assets/images/About/mobile.png";
import flag1Fallback from "../assets/images/About/card_1_logo.svg";
import flag2Fallback from "../assets/images/About/card_2_logo.svg";
import flag3Fallback from "../assets/images/About/card_3_logo.svg";
import flag4Fallback from "../assets/images/About/card_4_logo.svg";
import flag5Fallback from "../assets/images/AudioTour/card_9_logo.svg";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const sanitizeImage = (image) => {
    if (!image) return null;
    const url = sanitize(image?.url || "");
    if (!url) return null;
    return { url, alt: sanitize(image?.alt || "") };
};

const FrameSliderSection = ({ fields }) => {
    const trackRef = useRef(null);
    const phoneRef = useRef(null);
    const navigate = useNavigate();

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

    const sanitizedData = useMemo(() => {
        if (!fields) return null;

        // Title (HTML with span) - e.g., "<p>Share your <span>Vancouver view</span> from above with everyone</p>"
        const titleHtml = sanitize(fields.title || "");
        
        // Subtitle (HTML with strong) - e.g., "Tag us @VancouverLookout <strong>— #SeeItAllFromHere</strong>"
        const subtitleHtml = sanitize(fields.subtitle || "");

        // Button
        const buttonText = sanitize(fields.button_text || "");
        const buttonUrl = sanitize(fields.button_url || "");

        // Mobile frame
        const mobileFrame = sanitizeImage(fields.mobile_frame);

        // Flags (array of images) - always need 5 flags
        const flagsArray = Array.isArray(fields.flags) ? fields.flags : [];
        const flags = [
            sanitizeImage(flagsArray[0]) || { url: flag1Fallback, alt: "flag1" },
            sanitizeImage(flagsArray[1]) || { url: flag2Fallback, alt: "flag2" },
            sanitizeImage(flagsArray[2]) || { url: flag3Fallback, alt: "flag3" },
            sanitizeImage(flagsArray[3]) || { url: flag4Fallback, alt: "flag4" },
            sanitizeImage(flagsArray[4]) || { url: flag5Fallback, alt: "flag5" },
        ].map((flag, index) => ({
            ...flag,
            className: `flag flag${index + 1}`,
        }));

        // Slider images (array of images - each item has an "image" property)
        const sliderImages = Array.isArray(fields.slider_images)
            ? fields.slider_images
                .map((item) => {
                    // Handle both direct image object and nested image property
                    const imageObj = item?.image || item;
                    return sanitizeImage(imageObj);
                })
                .filter(Boolean)
            : [];

        // Must have at least slider images to render
        if (sliderImages.length === 0) return null;

        return {
            titleHtml,
            subtitleHtml,
            buttonText,
            buttonUrl,
            mobileFrame,
            flags,
            sliderImages,
        };
    }, [fields]);

    useEffect(() => {
        const track = trackRef.current;
        const phoneEl = phoneRef.current;

        if (!track || !phoneEl) return;

        // Set phone image (if needed)
        if (sanitizedData?.mobileFrame?.url) {
            phoneEl.src = sanitizedData.mobileFrame.url;
        }

        // Disable CSS animation
        track.style.animation = "none";

        // SLIDES LIST
        let slides = Array.from(track.querySelectorAll(".slide"));

        // CONFIG
        const speedPxPerSec = 120;
        const pauseMs = 2000;
        const centerThresholdPx = 40;

        // STATE
        let pos = 0;
        let lastTime = null;
        let pausedUntil = 0;
        let lastCentered = null;

        const applyPos = () => {
            track.style.transform = `translate3d(${pos}px,0,0)`;
        };

        const getPhoneScreenCenterX = () => {
            const r = phoneEl.getBoundingClientRect();
            const bezelLeft = r.width * 0.055;
            const bezelRight = r.width * 0.055;
            const screenLeft = r.left + bezelLeft;
            const screenRight = r.right - bezelRight;
            return (screenLeft + screenRight) / 2;
        };

        const snapSlideToCenter = (slide) => {
            const phoneCenterX = getPhoneScreenCenterX();
            const sRect = slide.getBoundingClientRect();
            const slideCenterX = sRect.left + sRect.width / 2;

            const correction = phoneCenterX - slideCenterX;
            pos += correction;
            applyPos();
        };

        const checkAndHandleCenter = (now) => {
            const phoneCenter = getPhoneScreenCenterX();

            slides.forEach((slide) => {
                const rect = slide.getBoundingClientRect();
                const slideCenter = rect.left + rect.width / 2;
                const dist = Math.abs(slideCenter - phoneCenter);

                if (dist < centerThresholdPx && now > pausedUntil && slide !== lastCentered) {
                    snapSlideToCenter(slide);
                    slide.classList.add("is-center");
                    lastCentered = slide;

                    pausedUntil = now + pauseMs;

                    setTimeout(() => {
                        if (slide?.classList) slide.classList.remove("is-center");
                    }, pauseMs - 150);
                }

                if (dist > centerThresholdPx + 80 && slide === lastCentered && now > pausedUntil) {
                    lastCentered = null;
                }
            });
        };

        const loop = (now) => {
            if (!lastTime) lastTime = now;
            const dt = (now - lastTime) / 1000;
            lastTime = now;

            if (now > pausedUntil) {
                pos -= speedPxPerSec * dt;

                const halfWidth = track.scrollWidth / 2;
                if (Math.abs(pos) > halfWidth) {
                    pos += halfWidth;
                    lastCentered = null;
                }
                applyPos();
            }

            checkAndHandleCenter(now);
            requestAnimationFrame(loop);
        };

        const init = () => {
            slides = Array.from(track.querySelectorAll(".slide"));
            pos = -Math.floor(track.scrollWidth / 4);
            applyPos();
        };

        init();
        requestAnimationFrame(loop);
        window.addEventListener("resize", init);

        return () => {
            window.removeEventListener("resize", init);
        };
    }, [sanitizedData]);

    if (!sanitizedData) return null;

    const {
        titleHtml,
        subtitleHtml,
        buttonText,
        buttonUrl,
        mobileFrame,
        flags,
        sliderImages,
    } = sanitizedData;

    return (
        <div>
            <div className="social">
                {/* Header */}
                <div className="social-header">
                    {titleHtml && (
                        <h2 dangerouslySetInnerHTML={{ __html: titleHtml.replace(/^<p>|<\/p>$/g, "") }} />
                    )}

                    {subtitleHtml && (
                        <p className="tagline" dangerouslySetInnerHTML={{ __html: subtitleHtml }} />
                    )}

                    {buttonText && buttonUrl && (
                        <button 
                            className="social-btn"
                            onClick={() => {
                                if (buttonUrl) {
                                    if (isInternalUrl(buttonUrl)) {
                                        navigate(buttonUrl);
                                    } else {
                                        window.location.href = buttonUrl;
                                    }
                                }
                            }}
                        >
                            <p>{buttonText}</p>
                            <img src={arrowRightUp} alt="Arrow Right Up" />
                        </button>
                    )}
                </div>

                {/* Slider Section */}
                <div className="slider-container">
                    <div className="mobile-frame" ref={phoneRef}>
                        <img 
                            src={mobileFrame?.url || mobileFrameFallback} 
                            alt={mobileFrame?.alt || "Mobile Frame"} 
                        />
                    </div>

                    <img src={flags[0].url} className={flags[0].className} alt={flags[0].alt} />
                    <img src={flags[1].url} className={flags[1].className} alt={flags[1].alt} />
                    <img src={flags[2].url} className={flags[2].className} alt={flags[2].alt} />
                    <img src={flags[3].url} className={flags[3].className} alt={flags[3].alt} />
                    <img src={flags[4].url} className={flags[4].className} alt={flags[4].alt} />

                    {/* Infinite sliding track */}
                    <div className="slider-track" id="sliderTrack" ref={trackRef}>
                        {/* First Set */}
                        {sliderImages.map((img, i) => (
                            <div className="slide" key={`s1-${i}`}>
                                <img src={img.url} alt={img.alt || `View ${i + 1}`} />
                            </div>
                        ))}

                        {/* Duplicate Set */}
                        {sliderImages.map((img, i) => (
                            <div className="slide" key={`s2-${i}`}>
                                <img src={img.url} alt={img.alt || `View Duplicate ${i + 1}`} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FrameSliderSection;
