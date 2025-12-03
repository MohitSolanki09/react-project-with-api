import React, { useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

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
    const trackRef = useRef(null);
    const phoneRef = useRef(null);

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

    useEffect(() => {
        const track = trackRef.current;
        const phoneEl = phoneRef.current;

        if (!track || !phoneEl || !sanitizedData) return;

        // Set phone image
        if (sanitizedData.mobileFrame?.url) {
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
        const scaleStartDistance = 250; // Start scaling when within 250px of center
        let wrapCooldownUntil = 0; // Prevent snap correction immediately after wrap
        let lastWrapTime = 0; // Track when last wrap occurred

        // STATE
        let pos = 0;
        let targetPos = 0; // Smooth interpolation target
        let lastTime = null;
        let pausedUntil = 0;
        let lastCentered = null;
        let isResizing = false;
        let resizeTimeout = null;

        // Track margin state for slides 1 and 2
        const marginState = {
            0: false, // Slide 1: false = not in margin zone, true = in margin zone
            1: false  // Slide 2: false = not in margin zone, true = in margin zone
        };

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

        // Smooth snap to center using interpolation
        const snapSlideToCenter = (slide) => {
            const phoneCenterX = getPhoneScreenCenterX();
            const sRect = slide.getBoundingClientRect();
            const slideCenterX = sRect.left + sRect.width / 2;

            const correction = phoneCenterX - slideCenterX;
            const slideIndex = slides.indexOf(slide);
            const isTrackedSlide = slideIndex === 0 || slideIndex === 1;

            // Set target instead of instantly applying
            targetPos = pos + correction;

            if (isTrackedSlide) {
                console.log(`[SNAP Slide ${slideIndex + 1}] Pos: ${pos.toFixed(1)}px | Correction: ${correction.toFixed(1)}px | TargetPos: ${targetPos.toFixed(1)}px`);
            }
        };

        const checkAndHandleCenter = (now) => {
            const phoneCenter = getPhoneScreenCenterX();
            const minScale = 0.85; // Default scale
            const maxScale = 1.2; // Center scale
            const isInWrapCooldown = now <= wrapCooldownUntil;
            const timeSinceWrap = now - lastWrapTime;
            const wrapTransitionDuration = 600; // Extended transition period after wrap (600ms)
            const isInWrapTransition = timeSinceWrap < wrapTransitionDuration;

            slides.forEach((slide, index) => {
                const rect = slide.getBoundingClientRect();
                const slideCenter = rect.left + rect.width / 2;
                const dist = Math.abs(slideCenter - phoneCenter);

                // Track only 1st and 2nd slides (index 0 and 1)
                const isTrackedSlide = index === 0 || index === 1;

                // Progressive scaling based on distance from center
                if (dist < scaleStartDistance) {
                    // Check if entering margin zone
                    if (isTrackedSlide && !marginState[index]) {
                        console.log(`[MARGIN START Slide ${index + 1}] Distance: ${dist.toFixed(1)}px | Pos: ${pos.toFixed(1)}px`);
                        marginState[index] = true;
                    }

                    // Calculate progress: 0 (far) to 1 (center)
                    const scaleProgress = 1 - (dist / scaleStartDistance);

                    // Progressive scale: closer to center = larger scale
                    const currentScale = minScale + (maxScale - minScale) * scaleProgress;
                    slide.style.transform = `translateY(0px) scale(${currentScale})`;

                    // Progressive margin: increases from 0 to 25px as it approaches center
                    const marginValue = 25 * scaleProgress; // 0 to 25px based on same progress
                    slide.style.marginLeft = `${marginValue}px`;
                    slide.style.marginRight = `${marginValue}px`;
                } else {
                    // Check if exiting margin zone
                    if (isTrackedSlide && marginState[index]) {
                        console.log(`[MARGIN END Slide ${index + 1}] Distance: ${dist.toFixed(1)}px | Pos: ${pos.toFixed(1)}px`);
                        marginState[index] = false;
                    }

                    // During wrap cooldown and transition, maintain current scale/margin to prevent jerk
                    // After transition, smoothly reset to default using CSS transitions
                    if (!isInWrapCooldown && !isInWrapTransition) {
                        // Only reset when NOT in wrap cooldown or transition period
                        // This prevents the jerk when slides are transitioning after wrap
                        // The CSS transition (0.4s) will handle the smooth reset
                        slide.style.transform = 'translateY(0px) scale(0.85)';
                        slide.style.marginLeft = '0px';
                        slide.style.marginRight = '0px';
                    }
                    // During wrap cooldown/transition: maintain current state - don't reset
                    // This allows slides to smoothly transition without sudden jumps
                    // The progressive scaling will handle slides as they approach center naturally
                }

                // Handle center snap and pause - smooth approach
                // Prevent snap immediately after wrap to avoid jerk
                if (dist < centerThresholdPx && now > pausedUntil && now > wrapCooldownUntil && slide !== lastCentered) {
                    if (isTrackedSlide) {
                        console.log(`[CENTER REACHED Slide ${index + 1}] Distance: ${dist.toFixed(1)}px | Pos: ${pos.toFixed(1)}px | About to snap and pause`);
                    }

                    // Smooth snap (already handled by interpolation in loop)
                    snapSlideToCenter(slide);
                    slide.classList.add("is-center");
                    lastCentered = slide;

                    // Smooth pause: gradually reduce speed instead of instant stop
                    pausedUntil = now + pauseMs;

                    if (isTrackedSlide) {
                        console.log(`[PAUSE SET Slide ${index + 1}] PausedUntil: ${pausedUntil.toFixed(0)} | Current: ${now.toFixed(0)} | Duration: ${pauseMs}ms`);
                    }

                    // Remove center class smoothly before resume
                    setTimeout(() => {
                        if (slide?.classList) slide.classList.remove("is-center");
                    }, pauseMs - 200);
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

            // Smooth interpolation towards target position (for snap correction)
            // Skip interpolation during wrap cooldown to prevent jerk
            const snapEasing = 0.15; // Smooth interpolation factor
            const posBeforeInterp = pos;
            if (now > wrapCooldownUntil && Math.abs(targetPos - pos) > 0.5) {
                pos += (targetPos - pos) * snapEasing;
                const interpDelta = pos - posBeforeInterp;
                const isInterpRight = interpDelta > 0;

                // Log only backward interpolation (critical issue)
                if (isInterpRight && Math.abs(interpDelta) > 1) {
                    console.log(`[INTERPOLATE BACKWARD!] Pos: ${posBeforeInterp.toFixed(1)}px → ${pos.toFixed(1)}px | TargetPos: ${targetPos.toFixed(1)}px | Delta: ${interpDelta.toFixed(2)}px`);
                }
            } else if (now <= wrapCooldownUntil) {
                // During wrap cooldown, sync target immediately to prevent interpolation conflict
                targetPos = pos;
            } else {
                pos = targetPos;
            }

            const isPaused = now <= pausedUntil;
            const wasPaused = lastTime && (lastTime - dt * 1000) <= pausedUntil;

            if (!isPaused && !isResizing) {
                const posBeforeMove = pos;
                pos -= speedPxPerSec * dt;
                targetPos = pos; // Keep target in sync during normal movement

                const posDelta = pos - posBeforeMove;
                const isMovingRight = posDelta > 0; // Positive delta = moving right (backward)
                const isMovingLeft = posDelta < 0;  // Negative delta = moving left (forward)

                // Log when movement resumes after pause - CRITICAL for backward movement detection
                if (wasPaused) {
                    console.log(`[RESUME] Movement resumed | Pos: ${posBeforeMove.toFixed(1)}px → ${pos.toFixed(1)}px | Delta: ${posDelta.toFixed(2)}px | Direction: ${isMovingRight ? 'RIGHT (BACKWARD!)' : isMovingLeft ? 'LEFT (FORWARD)' : 'STATIONARY'} | Speed: ${speedPxPerSec}px/s`);
                }

                // CRITICAL: Log backward movement (moving right)
                if (isMovingRight && Math.abs(posDelta) > 0.1) {
                    console.log(`[BACKWARD MOVEMENT!] Pos: ${posBeforeMove.toFixed(1)}px → ${pos.toFixed(1)}px | Delta: ${posDelta.toFixed(2)}px | This is WRONG - slider moving right!`);
                }

                // Log significant position changes (every 50px or so)
                if (Math.floor(posBeforeMove / 50) !== Math.floor(pos / 50)) {
                    console.log(`[MOVE] Pos: ${posBeforeMove.toFixed(1)}px → ${pos.toFixed(1)}px | Delta: ${posDelta.toFixed(1)}px | Direction: ${isMovingRight ? 'RIGHT' : 'LEFT'}`);
                }

                // Smooth infinite loop wrap - BUT prevent wrap if any slide is near center
                const halfWidth = track.scrollWidth / 2;
                const shouldWrap = Math.abs(pos) > halfWidth;

                if (shouldWrap) {
                    // Check if any slide is near center before wrapping
                    let anySlideNearCenter = false;
                    const phoneCenter = getPhoneScreenCenterX();
                    slides.forEach((slide) => {
                        const rect = slide.getBoundingClientRect();
                        const slideCenter = rect.left + rect.width / 2;
                        const dist = Math.abs(slideCenter - phoneCenter);
                        if (dist < scaleStartDistance) {
                            anySlideNearCenter = true;
                        }
                    });

                    // Only wrap if no slide is near center, OR if we're way past the threshold (safety)
                    const wrapThreshold = halfWidth * 1.2; // Increased to 20% past threshold for smoother wrap
                    if (!anySlideNearCenter || Math.abs(pos) > wrapThreshold) {
                        const beforeWrap = pos;
                        
                        // Wrap logic for infinite loop with duplicated slides
                        // When pos < -halfWidth, we've moved one full cycle, so wrap to equivalent position
                        if (pos <= -halfWidth) {
                            pos += halfWidth; // Jump to equivalent position in duplicate set
                        } else if (pos >= halfWidth) {
                            pos -= halfWidth; // Edge case for positive pos
                        }
                        
                        targetPos = pos; // Sync target immediately after wrap
                        lastCentered = null;
                        
                        // Set cooldown to prevent snap correction and scale reset immediately after wrap (400ms)
                        wrapCooldownUntil = now + 400; // Increased cooldown for smoother transition
                        lastWrapTime = now; // Track wrap time for extended transition period

                        const wrapDelta = pos - beforeWrap;
                        console.log(`[WRAP] Before: ${beforeWrap.toFixed(1)}px | After: ${pos.toFixed(1)}px | Delta: ${wrapDelta.toFixed(1)}px | HalfWidth: ${halfWidth.toFixed(1)}px`);
                    } else {
                        // Defer wrap - log it (but reduce log frequency to avoid spam)
                        if (Math.random() < 0.1) { // Log only 10% of deferrals
                            console.log(`[WRAP DEFERRED] Pos: ${pos.toFixed(1)}px | Slide near center - wrap delayed`);
                        }
                    }
                }
            } else if (isPaused && !wasPaused) {
                // Log when pause starts
                const timeLeft = pausedUntil - now;
                console.log(`[PAUSE] Started | Duration: ${pauseMs}ms | TimeLeft: ${timeLeft.toFixed(0)}ms | Pos: ${pos.toFixed(1)}px | LastCentered: ${lastCentered ? 'Yes' : 'No'}`);
            }

            applyPos();
            checkAndHandleCenter(now);
            requestAnimationFrame(loop);
        };

        const init = (smooth = false) => {
            slides = Array.from(track.querySelectorAll(".slide"));
            const newPos = -Math.floor(track.scrollWidth / 4);

            if (smooth) {
                // Smoothly transition to new position on resize
                targetPos = newPos;
                // Don't instantly set pos, let interpolation handle it
            } else {
                // Instant set only on initial load
                pos = newPos;
                targetPos = newPos;
                applyPos();
            }
        };

        // Debounced resize handler
        const handleResize = () => {
            isResizing = true;

            // Clear existing timeout
            if (resizeTimeout) {
                clearTimeout(resizeTimeout);
            }

            // Smoothly recalculate after resize completes
            resizeTimeout = setTimeout(() => {
                init(true);
                isResizing = false;
            }, 150); // Wait 150ms after resize stops
        };

        init();
        requestAnimationFrame(loop);
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            if (resizeTimeout) {
                clearTimeout(resizeTimeout);
            }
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
    );
};

export default FrameSliderSection;
