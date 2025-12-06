import React, { useEffect, useRef, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Splide, SplideSlide } from '@splidejs/react-splide';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import '@splidejs/react-splide/css';
import 'swiper/css';

import arrowRightUp from "../assets/images/Home/Arrow Right Up.svg";

// Fallback images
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
    const navigate = useNavigate();
    const phoneRef = useRef(null);

    // Refs for Splide instances
    const splideLeft2Ref = useRef(null);
    const splideLeftRef = useRef(null);
    const splideCenterRef = useRef(null);
    const splideRightRef = useRef(null);
    const splideRight2Ref = useRef(null);
    const swiperRef = useRef(null);

    const [autoplayInterval, setAutoplayInterval] = useState(null);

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

        // Title (HTML with span)
        const titleHtml = sanitize(fields.title || "");

        // Subtitle (HTML with strong)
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

        // Slider images
        const sliderImages = Array.isArray(fields.slider_images)
            ? fields.slider_images
                .map((item) => {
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

    // Splide options - matching reference code
    const splideOptions = {
        type: "loop",
        perPage: 1,
        perMove: 1,
        arrows: false,
        slideFocus: false,
        pagination: false,
        rewind: false,
        drag: false,
        speed: 800,
        clones: 6,
        easing: "cubic-bezier( .42, 0, .58, 1 )",
        updateOnMove: true,
    };

    // Initialize sliders after mount
    useEffect(() => {
        if (!sanitizedData) return;

        // Set initial positions for side sliders
        setTimeout(() => {
            if (splideLeft2Ref.current?.splide) {
                splideLeft2Ref.current.splide.go("-2");
            }
            if (splideLeftRef.current?.splide) {
                splideLeftRef.current.splide.go("-1");
            }
            if (splideRightRef.current?.splide) {
                splideRightRef.current.splide.go("+1");
            }
            if (splideRight2Ref.current?.splide) {
                splideRight2Ref.current.splide.go("+2");
            }
        }, 100);
    }, [sanitizedData]);

    // Autoplay functionality - matching reference code (4000ms interval)
    const handleNext = () => {
        if (splideLeft2Ref.current?.splide) {
            splideLeft2Ref.current.splide.go("+1");
        }
        if (splideLeftRef.current?.splide) {
            splideLeftRef.current.splide.go("+1");
        }
        if (splideCenterRef.current?.splide) {
            splideCenterRef.current.splide.go("+1");
        }
        if (splideRightRef.current?.splide) {
            splideRightRef.current.splide.go("+1");
        }
        if (splideRight2Ref.current?.splide) {
            splideRight2Ref.current.splide.go("+1");
        }
        if (swiperRef.current) {
            swiperRef.current.slideNext();
        }
    };

    const startAutoplay = () => {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
        }
        const interval = setInterval(() => {
            handleNext();
        }, 4000); // 4 seconds as per reference
        setAutoplayInterval(interval);
    };

    // Start autoplay after component mounts - matching reference code (1 second delay)
    useEffect(() => {
        if (!sanitizedData) return;

        const timer = setTimeout(() => {
            startAutoplay();
        }, 1000); // 1 second delay as per reference

        return () => {
            clearTimeout(timer);
            if (autoplayInterval) {
                clearInterval(autoplayInterval);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sanitizedData]);

    // Set phone image
    useEffect(() => {
        const phoneEl = phoneRef.current;
        if (phoneEl && sanitizedData?.mobileFrame?.url) {
            phoneEl.src = sanitizedData.mobileFrame.url;
        }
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
        <div className="social">
            {/* Header */}
            <div className="social-header">
                {titleHtml ? (
                    <h2 dangerouslySetInnerHTML={{ __html: titleHtml.replace(/^<p>|<\/p>$/g, "") }} />
                ) : (
                    <h2>
                        Share your <span>Vancouver view</span> from above with everyone
                    </h2>
                )}

                {subtitleHtml ? (
                    <p className="tagline" dangerouslySetInnerHTML={{ __html: subtitleHtml }} />
                ) : (
                    <p className="tagline">
                        TAG US @VANCOUVERLOOKOUT — <strong>#SEEITALLFROMHERE</strong>
                    </p>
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
                <div className="slider-container__bottom-fade"></div>
                <div className="mobile-frame" ref={phoneRef}>
                    <img
                        src={mobileFrame?.url || mobileFrameFallback}
                        alt={mobileFrame?.alt || "Mobile Frame"}
                    />
                </div>

                <img src={flags[4].url} className={flags[0].className} alt={flags[0].alt} />
                <img src={flags[1].url} className={flags[1].className} alt={flags[1].alt} />
                <img src={flags[2].url} className={flags[2].className} alt={flags[2].alt} />
                <img src={flags[3].url} className={flags[3].className} alt={flags[3].alt} />
                <img src={flags[4].url} className={flags[4].className} alt={flags[4].alt} />

                {/* Slider Main Wrapper */}
                <div className="slider_main-wrapper">
                    {/* Left-2 Splide Slider */}
                    <Splide
                        ref={splideLeft2Ref}
                        options={splideOptions}
                        className="splide is-left-2 slider-1"
                    >
                        {sliderImages.map((img, index) => (
                            <SplideSlide key={`left2-${index}`}>
                                <Link to="#" className="slide_image-wrapper">
                                    <img
                                        src={img.url}
                                        alt={img.alt || `View ${index + 1}`}
                                        className="slide_image"
                                        loading="lazy"
                                    />
                                </Link>
                            </SplideSlide>
                        ))}
                    </Splide>

                    {/* Left Splide Slider */}
                    <Splide
                        ref={splideLeftRef}
                        options={splideOptions}
                        className="splide is-left slider-2"
                    >
                        {sliderImages.map((img, index) => (
                            <SplideSlide key={`left-${index}`}>
                                <Link to="#" className="slide_image-wrapper">
                                    <img
                                        src={img.url}
                                        alt={img.alt || `View ${index + 1}`}
                                        className="slide_image"
                                        loading="lazy"
                                    />
                                </Link>
                            </SplideSlide>
                        ))}
                    </Splide>

                    {/* Center Splide Slider (Desktop) */}
                    <Splide
                        ref={splideCenterRef}
                        options={splideOptions}
                        className="splide is-center slider-3"
                    >
                        {sliderImages.map((img, index) => (
                            <SplideSlide key={`center-${index}`}>
                                <Link to="#" className="slide_image-wrapper">
                                    <img
                                        src={img.url}
                                        alt={img.alt || `View ${index + 1}`}
                                        className="slide_image"
                                        loading="lazy"
                                    />
                                </Link>
                            </SplideSlide>
                        ))}
                    </Splide>

                    {/* Center Swiper Slider (Mobile) */}
                    <Swiper
                        className="swiper is-center slider-3"
                        modules={[Navigation]}
                        loop={true}
                        slidesPerView={3}
                        slidesPerGroup={1}
                        spaceBetween={10}
                        allowTouchMove={false}
                        speed={800}
                        watchSlidesProgress={true}
                        centeredSlides={true}
                        onSwiper={(swiper) => {
                            swiperRef.current = swiper;
                        }}
                    >
                        {sliderImages.map((img, index) => (
                            <SwiperSlide key={`swiper-${index}`}>
                                <Link to="#" className="slide_image-wrapper">
                                    <img
                                        src={img.url}
                                        alt={img.alt || `View ${index + 1}`}
                                        className="slide_image"
                                        loading="lazy"
                                    />
                                </Link>
                            </SwiperSlide>
                        ))}
                    </Swiper>

                    {/* Right Splide Slider */}
                    <Splide
                        ref={splideRightRef}
                        options={splideOptions}
                        className="splide is-right slider-4"
                    >
                        {sliderImages.map((img, index) => (
                            <SplideSlide key={`right-${index}`}>
                                <Link to="#" className="slide_image-wrapper">
                                    <img
                                        src={img.url}
                                        alt={img.alt || `View ${index + 1}`}
                                        className="slide_image"
                                        loading="lazy"
                                    />
                                </Link>
                            </SplideSlide>
                        ))}
                    </Splide>

                    {/* Right-2 Splide Slider */}
                    <Splide
                        ref={splideRight2Ref}
                        options={splideOptions}
                        className="splide is-right-2 slider-5"
                    >
                        {sliderImages.map((img, index) => (
                            <SplideSlide key={`right2-${index}`}>
                                <Link to="#" className="slide_image-wrapper">
                                    <img
                                        src={img.url}
                                        alt={img.alt || `View ${index + 1}`}
                                        className="slide_image"
                                        loading="lazy"
                                    />
                                </Link>
                            </SplideSlide>
                        ))}
                    </Splide>

                </div>
            </div>
        </div>
    );
};

export default FrameSliderSection;
