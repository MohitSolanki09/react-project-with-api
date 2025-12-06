// import React, { useEffect, useMemo, useRef } from "react";
// import "slick-carousel";
// import "slick-carousel/slick/slick.css";
// import "slick-carousel/slick/slick-theme.css";


// const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

// const MustVisitSection = ({ fields, sectionId }) => {
//     const sliderRef = useRef(null);
//     const eyebrow = sanitize(fields?.eyebrow);
//     const title = sanitize(fields?.title);
//     const images = Array.isArray(fields?.images)
//         ? fields.images
//             .map((item) => item?.image?.url)
//             .filter(Boolean)
//         : [];

//     const mobileTrack = useMemo(() => {
//         if (!images.length) return [];
//         return [...images, ...images];
//     }, [images]);

//     const shouldRender = Boolean(eyebrow || title || images.length);

//     useEffect(() => {
//         if (!images.length || typeof window === "undefined") return undefined;

//         let timer = null;
//         let positionTimer = null;
//         let retryCount = 0;
//         const maxRetries = 10;

//         const initSlider = () => {
//             // Check if jQuery and slick are available
//             if (!window.$ || typeof window.$.fn.slick === "undefined") {
//                 retryCount++;
//                 if (retryCount < maxRetries) {
//                     timer = setTimeout(initSlider, 100);
//                 } else {
//                     console.warn("Slick carousel not available after retries");
//                 }
//                 return;
//             }

//             if (!sliderRef.current) {
//                 retryCount++;
//                 if (retryCount < maxRetries) {
//                     timer = setTimeout(initSlider, 100);
//                 }
//                 return;
//             }

//             const $element = window.$(sliderRef.current);

//             // Check if element exists in DOM
//             if (!$element.length) {
//                 retryCount++;
//                 if (retryCount < maxRetries) {
//                     timer = setTimeout(initSlider, 100);
//                 }
//                 return;
//             }

//             // Clean up any existing slick instance first
//             if ($element.hasClass("slick-initialized")) {
//                 try {
//                     $element.slick("unslick");
//                 } catch (error) {
//                     // Ignore cleanup errors
//                 }
//             }

//             // Initialize slick if not already initialized
//             if (!$element.hasClass("slick-initialized")) {
//                 try {
//                     $element.slick({
//                         slidesToShow: 6,
//                         slidesToScroll: 1,
//                         infinite: true,
//                         autoplay: true,
//                         autoplaySpeed: 0,
//                         speed: 4000,
//                         cssEase: "linear",
//                         arrows: false,
//                         dots: false,
//                         pauseOnHover: false,
//                         variableWidth: true,
//                         centerMode: false,
//                         swipe: false,
//                         touchMove: false,
//                         rtl: false,
//                         adaptiveHeight: false,
//                     });

//                     // Set position after initialization (matching Testimonial pattern)
//                     positionTimer = setTimeout(() => {
//                         if ($element.length && $element.hasClass("slick-initialized")) {
//                             try {
//                                 $element.slick("setPosition");
//                             } catch (error) {
//                                 // Ignore errors
//                             }
//                         }
//                     }, 300);
//                 } catch (error) {
//                     console.error("Slick slider initialization error:", error);
//                 }
//             }
//         };

//         // Initialize after DOM updates (matching Testimonial timing)
//         timer = setTimeout(initSlider, 300);

//         return () => {
//             if (timer) clearTimeout(timer);
//             if (positionTimer) clearTimeout(positionTimer);

//             if (sliderRef.current && window.$) {
//                 const $element = window.$(sliderRef.current);
//                 if ($element.length && $element.hasClass("slick-initialized")) {
//                     try {
//                         $element.slick("unslick");
//                     } catch (error) {
//                         // Ignore cleanup errors
//                     }
//                 }
//             }
//         };
//     }, [images, sectionId]);

//     if (!shouldRender) return null;

//     return (
//         <>
//             <section className="must-visit">
//                 <div className="mv-wrap">
//                     {(eyebrow || title) && (
//                         <div className="mv-head">
//                             {eyebrow && <span className="mv-eyebrow">{eyebrow}</span>}
//                             {title && <h2 className="mv-title">{title}</h2>}
//                         </div>
//                     )}

//                     {images.length > 0 && (
//                         <div className="mv-logos" ref={sliderRef} data-section-id={sectionId} ref={sliderRef}>
//                             {images.map((img, index) => (
//                                 <div className="mv-logo" key={`${img}-${index}`}>
//                                     <img src={img} alt={`View ${index + 1}`} />
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             </section>

//             {images.length > 0 && (
//                 <section className="must-visit-mobile">
//                     <div className="mv-wrap-m">
//                         {(eyebrow || title) && (
//                             <div className="mv-head-m">
//                                 {eyebrow && <span className="mv-eyebrow-m">{eyebrow}</span>}
//                                 {title && <h2 className="mv-title-m">{title}</h2>}
//                             </div>
//                         )}

//                         <div className="mv-logos-m">
//                             <div className="mv-track-m">
//                                 <div className="set_1">
//                                     {mobileTrack.map((img, index) => (
//                                         <div className="mv-logo-m" key={`set1-${index}`}>
//                                             <img src={img} alt={`View ${index + 1}`} />
//                                         </div>
//                                     ))}
//                                 </div>

//                                 <div className="set_2">
//                                     {mobileTrack.map((img, index) => (
//                                         <div className="mv-logo-m" key={`set2-${index}`}>
//                                             <img src={img} alt={`View ${index + 1}`} />
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </section>
//             )}
//         </>
//     );
// };

// export default MustVisitSection;






import React, { useEffect, useMemo, useRef } from "react";
import "slick-carousel";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const MustVisitSection = ({ fields, sectionId }) => {
    const sliderRef = useRef(null);

    // SAFE dynamic values
    const eyebrow = sanitize(fields?.eyebrow);
    const title = sanitize(fields?.title);

    // Extract image URLs safely
    const images = Array.isArray(fields?.images)
        ? fields.images.map((item) => item?.image?.url || "").filter(Boolean)
        : [];

    // Desktop REPEATED IMAGE LIST — required for smooth continuous scroll
    const repeatedImages = useMemo(() => {
        if (!images.length) return [];
        return [...images, ...images, ...images]; // repeat 3× like your static slider
    }, [images]);

    // Mobile track repetition
    const mobileTrack = useMemo(() => {
        if (!images.length) return [];
        return [...images, ...images, ...images];
    }, [images]);

    const shouldRender = Boolean(eyebrow || title || images.length);

    /* =====================================================
       Scroll Animation (Lookout)
    ===================================================== */
    useEffect(() => {
        const section = document.querySelector(".section-lookout");
        const card = section?.querySelector(".lookout-card");

        const onScroll = () => {
            if (!section || !card) return;

            const secRect = section.getBoundingClientRect();
            const cardRect = card.getBoundingClientRect();
            const viewH = window.innerHeight;

            const inView = secRect.top < viewH * 0.7 && secRect.bottom > viewH * 0.25;
            const covered = cardRect.top < 160;

            if (inView && !covered) {
                section.classList.add("active");
                section.classList.remove("covered");
            } else if (inView && covered) {
                section.classList.add("covered");
                section.classList.remove("active");
            } else {
                section.classList.remove("active", "covered");
            }
        };

        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    /* =====================================================
       Slick Slider Initialization (Desktop Logos)
    ===================================================== */
    useEffect(() => {
        if (!repeatedImages.length || typeof window === "undefined") return;

        let timer = null;
        let positionTimer = null;

        timer = setTimeout(() => {
            if (!sliderRef.current || !window.$ || !window.$.fn.slick) return;

            const $element = window.$(sliderRef.current);

            if (!$element.hasClass("slick-initialized")) {
                try {
                    $element.slick({
                        slidesToShow: 6,
                        slidesToScroll: 1,
                        infinite: true, // always true now since track is long
                        autoplay: true,
                        autoplaySpeed: 0,
                        speed: 4000,
                        cssEase: "linear",
                        arrows: false,
                        dots: false,
                        pauseOnHover: false,
                        pauseOnFocus: false,
                        pauseOnDotsHover: false,
                        variableWidth: true,
                        centerMode: false,
                        swipe: false,
                        touchMove: false,
                        adaptiveHeight: false,
                        focusOnSelect: false, // Prevent focus from pausing
                    });

                    // Prevent clicks from pausing the slider
                    $element.on('click', '.mv-logo', function(e) {
                        e.preventDefault();
                        e.stopPropagation();
                        // Force autoplay to continue
                        if ($element.hasClass("slick-initialized")) {
                            try {
                                $element.slick("slickPlay");
                            } catch {}
                        }
                    });

                    // Ensure autoplay continues after any event
                    $element.on('afterChange', function() {
                        try {
                            $element.slick("slickPlay");
                        } catch {}
                    });

                    // Prevent any pause events
                    $element.on('mouseenter mouseleave click mousedown', function() {
                        try {
                            $element.slick("slickPlay");
                        } catch {}
                    });

                    positionTimer = setTimeout(() => {
                        if ($element.hasClass("slick-initialized")) {
                            try {
                                $element.slick("setPosition");
                                // Ensure autoplay starts
                                $element.slick("slickPlay");
                            } catch { }
                        }
                    }, 300);
                } catch (e) {
                    console.error("Slick init error:", e);
                }
            }
        }, 300);

        return () => {
            if (timer) clearTimeout(timer);
            if (positionTimer) clearTimeout(positionTimer);

            if (sliderRef.current && window.$) {
                const $element = window.$(sliderRef.current);
                if ($element.hasClass("slick-initialized")) {
                    try {
                        // Remove all event listeners
                        $element.off('click', '.mv-logo');
                        $element.off('afterChange');
                        $element.off('mouseenter mouseleave click mousedown');
                        $element.slick("unslick");
                    } catch { }
                }
            }
        };
    }, [repeatedImages, sectionId]);

    if (!shouldRender) return null;

    /* =====================================================
       RENDER SECTION
    ===================================================== */
    return (
        <>
            {/* ===== Desktop Version ===== */}
            <section className="must-visit">
                <div className="mv-wrap">
                    {(eyebrow || title) && (
                        <div className="mv-head" data-stagger-index="0">
                            {eyebrow && <span className="mv-eyebrow">{eyebrow}</span>}
                            {title && <h2 className="mv-title">{title}</h2>}
                        </div>
                    )}

                    {repeatedImages.length > 0 && (
                        <div className="mv-logos" ref={sliderRef} data-section-id={sectionId}>
                            {repeatedImages.map((img, index) => (
                                <div 
                                    className="mv-logo" 
                                    key={`mv-${index}`}
                                    onClick={(e) => {
                                        // Prevent clicks from pausing the slider
                                        e.preventDefault();
                                        e.stopPropagation();
                                    }}
                                    onMouseDown={(e) => {
                                        // Prevent mouse down from pausing
                                        e.preventDefault();
                                        e.stopPropagation();
                                    }}
                                >
                                    <img src={img} alt={`View ${index + 1}`} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* ===== Mobile Version ===== */}
            {images.length > 0 && (
                <section className="must-visit-mobile">
                    <div className="mv-wrap-m">
                        {(eyebrow || title) && (
                            <div className="mv-head-m" data-stagger-index="0">
                                {eyebrow && <span className="mv-eyebrow-m">{eyebrow}</span>}
                                {title && <h2 className="mv-title-m">{title}</h2>}
                            </div>
                        )}

                        <div className="mv-logos-m">
                            <div className="mv-track-m">
                                <div className="set_1">
                                    {mobileTrack.map((img, index) => (
                                        <div className="mv-logo-m" key={`s1-${index}`}>
                                            <img src={img} alt={`View ${index + 1}`} />
                                        </div>
                                    ))}
                                </div>

                                <div className="set_2">
                                    {mobileTrack.map((img, index) => (
                                        <div className="mv-logo-m" key={`s2-${index}`}>
                                            <img src={img} alt={`View ${index + 1}`} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
};

export default MustVisitSection;
