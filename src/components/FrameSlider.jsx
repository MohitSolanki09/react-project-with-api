import React, { useEffect, useRef } from 'react'


// Mobile frame
import mobileFrame from "../assets/images/About/mobile.png";

// Flags
import flag1 from "../assets/images/About/card_1_logo.svg";
import flag2 from "../assets/images/About/card_2_logo.svg";
import flag3 from "../assets/images/About/card_3_logo.svg";
import flag4 from "../assets/images/About/card_4_logo.svg";
import flag5 from "../assets/images/AudioTour/card_9_logo.svg";

import arrowRightUp from "../assets/images/Home/Arrow Right Up.svg";

// Slider images
import slide1 from "../assets/images/About/view_slider1_img.jpg";
import slide2 from "../assets/images/About/view_slider2_img.jpg";
import slide3 from "../assets/images/About/view_slider3_img.jpg";
import slide4 from "../assets/images/About/view_slider4_img.jpg";
import slide5 from "../assets/images/About/view_slider5_img.jpg";


export default function FrameSlider() {
    const sliderImages = [slide1, slide2, slide3, slide4, slide5];

    const trackRef = useRef(null);
    const phoneRef = useRef(null);

    useEffect(() => {
        const track = trackRef.current;
        const phoneEl = phoneRef.current;

        if (!track || !phoneEl) return;

        // Set phone image (if needed)
        phoneEl.src = "../assets/images/About/mobile.png";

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
    }, []);

    return (
        <div>
            <div className="social">

                {/* Header */}
                <div className="social-header">
                    <h2>
                        Share your <span>Vancouver view</span> from above with everyone
                    </h2>

                    <p className="tagline">
                        TAG US @VANCOUVERLOOKOUT — <strong>#SEEITALLFROMHERE</strong>
                    </p>

                    <button className="social-btn">
                        <p>Let's See Your View</p>
                        <img src={arrowRightUp} alt="Arrow Right Up" />
                    </button>
                </div>

                {/* Slider Section */}
                <div className="slider-container">

                    <div className="mobile-frame" ref={phoneRef}>
                        <img src={mobileFrame} alt="Mobile Frame" />
                    </div>

                    <img src={flag1} className="flag flag1" alt="flag1" />
                    <img src={flag2} className="flag flag2" alt="flag2" />
                    <img src={flag3} className="flag flag3" alt="flag3" />
                    <img src={flag4} className="flag flag4" alt="flag4" />
                    <img src={flag5} className="flag flag5" alt="flag5" />


                    {/* Infinite sliding track */}
                    <div className="slider-track" id="sliderTrack" ref={trackRef}>

                        {/* First Set */}
                        {sliderImages.map((img, i) => (
                            <div className="slide" key={`s1-${i}`}>
                                <img src={img} alt={`View ${i + 1}`} />
                            </div>
                        ))}

                        {/* Duplicate Set */}
                        {sliderImages.map((img, i) => (
                            <div className="slide" key={`s2-${i}`}>
                                <img src={img} alt={`View Duplicate ${i + 1}`} />
                            </div>
                        ))}

                    </div>
                </div>
            </div>
        </div>
    )
}
