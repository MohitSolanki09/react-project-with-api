import React, { useEffect, useRef, useMemo } from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const sanitizeDescriptionHTML = (html) => {
    if (!html || typeof html !== "string") return "";
    
    // Remove nested section tags and their content
    // This prevents duplicate sections from being rendered
    let cleaned = html
        // Remove section tags and everything inside them
        .replace(/<section[^>]*>[\s\S]*?<\/section>/gi, "")
        // Remove any remaining empty section tags
        .replace(/<section[^>]*\/?>/gi, "")
        // Clean up multiple consecutive whitespace/newlines
        .replace(/\n\s*\n\s*\n/g, "\n")
        .trim();
    
    return cleaned;
};

const TimelineSection = ({ fields, sectionId }) => {
    const rootRef = useRef(null);

    const sanitizedData = useMemo(() => {
        if (!fields) return null;

        const eyebrow = sanitize(fields.eyebrow || "");
        const title = sanitize(fields.title || "");
        const items = Array.isArray(fields.items)
            ? fields.items
                .map((item) => {
                    const year = sanitize(item?.year || "");
                    const heading = sanitize(item?.heading || "");
                    const rawDescription = item?.description || "";
                    const description = sanitizeDescriptionHTML(rawDescription);
                    
                    // Explicitly handle false case - no image should be shown
                    let imageUrl = null;
                    if (item?.image === false) {
                        imageUrl = null;
                    } else if (item?.image?.url) {
                        const url = sanitize(item.image.url);
                        imageUrl = url || null;
                    }

                    if (!year && !heading && !description) return null;

                    return { year, heading, description, imageUrl };
                })
                .filter(Boolean)
            : [];

        const hasContent = eyebrow || title || items.length > 0;
        if (!hasContent) return null;

        return { eyebrow, title, items };
    }, [fields]);

    useEffect(() => {
        if (!sanitizedData || !rootRef.current) return undefined;

        const root = rootRef.current;
        const timeline = root.querySelector(".timeline");
        const progressFill = root.querySelector(".progress-fill");
        const progressDot = root.querySelector(".progress-dot");
        const items = Array.from(root.querySelectorAll(".timeline-item"));
        const dots = Array.from(root.querySelectorAll(".timeline-dot"));
        const line = root.querySelector(".timeline-progress");

        if (!timeline || !progressFill || !progressDot || !items.length || !dots.length || !line) return undefined;

        let rafId = null;
        let isRunning = true;
        
        // Smooth interpolation values
        let currentDotY = 0;
        let targetDotY = 0;
        let currentFillHeight = 0;
        let targetFillHeight = 0;

        const updateTimeline = () => {
            const viewportCenter = window.innerHeight / 2;

            let closestIndex = 0;
            let minDist = Infinity;

            dots.forEach((dot, i) => {
                const rect = dot.getBoundingClientRect();
                const centerY = rect.top + rect.height / 2;
                const dist = Math.abs(centerY - viewportCenter);
                if (dist < minDist) {
                    minDist = dist;
                    closestIndex = i;
                }
            });

            const currentDot = dots[closestIndex];
            if (!currentDot || !line) return;

            const lineRect = line.getBoundingClientRect();
            const dotRect = currentDot.getBoundingClientRect();

            const dotCenterY = dotRect.top + dotRect.height / 2;
            const relativeY = dotCenterY - lineRect.top;

            // Ensure relativeY is within bounds
            const maxHeight = line.offsetHeight;
            const clampedY = Math.max(0, Math.min(relativeY, maxHeight));

            // Set target positions for smooth interpolation
            targetDotY = clampedY - (progressDot ? progressDot.offsetHeight / 2 : 0);
            targetFillHeight = clampedY;

            // Update active states
            dots.forEach((dot, i) => {
                if (dot) {
                    dot.classList.toggle("active", i === closestIndex);
                }
            });

            // Update active year
            items.forEach((item) => item.classList.remove("active-year"));
            const activeItem = currentDot.closest(".timeline-item");
            if (activeItem) {
                activeItem.classList.add("active-year");
            }
        };

        // Smooth animation loop with interpolation
        const animate = () => {
            if (!isRunning) return;
            
            // Smooth interpolation using easing (ease-out effect)
            const easing = 0.15; // Lower value = smoother but slower
            const diffDot = targetDotY - currentDotY;
            const diffFill = targetFillHeight - currentFillHeight;
            
            // Only update if difference is significant (prevents jitter)
            if (Math.abs(diffDot) > 0.1) {
                currentDotY += diffDot * easing;
            } else {
                currentDotY = targetDotY;
            }
            
            if (Math.abs(diffFill) > 0.1) {
                currentFillHeight += diffFill * easing;
            } else {
                currentFillHeight = targetFillHeight;
            }

            // Apply smooth positions
            if (progressDot) {
                progressDot.style.top = currentDotY + "px";
            }
            if (progressFill) {
                progressFill.style.height = currentFillHeight + "px";
            }

            // Update target positions based on scroll
            updateTimeline();
            
            rafId = requestAnimationFrame(animate);
        };

        // Handle resize
        const handleResize = () => {
            // Recalculate on resize
            updateTimeline();
        };

        // Initial update and set initial positions
        updateTimeline();
        
        // Initialize current positions to target positions to avoid jump
        if (progressDot && progressFill && line) {
            const lineRect = line.getBoundingClientRect();
            const firstDot = dots[0];
            if (firstDot) {
                const dotRect = firstDot.getBoundingClientRect();
                const dotCenterY = dotRect.top + dotRect.height / 2;
                const relativeY = dotCenterY - lineRect.top;
                const clampedY = Math.max(0, Math.min(relativeY, line.offsetHeight));
                
                currentDotY = clampedY - progressDot.offsetHeight / 2;
                currentFillHeight = clampedY;
                targetDotY = currentDotY;
                targetFillHeight = currentFillHeight;
                
                // Set initial positions
                progressDot.style.top = currentDotY + "px";
                progressFill.style.height = currentFillHeight + "px";
            }
        }
        
        // Start animation loop (handles scroll updates smoothly)
        animate();

        // Add event listeners
        window.addEventListener("resize", handleResize, { passive: true });

        return () => {
            isRunning = false;
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
            window.removeEventListener("resize", handleResize);
        };
    }, [sanitizedData]);

    if (!sanitizedData) return null;

    const { eyebrow, title, items } = sanitizedData;

    return (
        <section className="timeline-section" ref={rootRef}>
            <div className="canvas">
                <div className="timeline-inner">
                    {(eyebrow || title) && (
                        <div className="timeline-header">
                            {eyebrow && <p className="small-title">{eyebrow}</p>}
                            {title && <h2>{title}</h2>}
                        </div>
                    )}

                    {items.length > 0 && (
                        <div className="timeline">
                            <div className="timeline-progress">
                                <div className="progress-fill"></div>
                                <div className="progress-dot"></div>
                            </div>

                            {items.map((item, index) => (
                                <div className="timeline-item" id={`timeline-${index + 1}`} key={`timeline-${index}`}>
                                    {item.year && <div className="timeline-year">{item.year}</div>}
                                    <div className="timeline-dot"></div>

                                    <div className="timeline-content">
                                        {item.heading && <h3>{item.heading}</h3>}
                                        {item.description && typeof item.description === "string" && item.description.length > 0 && (
                                            <div
                                                dangerouslySetInnerHTML={{ __html: item.description }}
                                                id={index === 2 ? "cont3" : index === 1 ? "cont2" : undefined}
                                            />
                                        )}

                                        {item.imageUrl && typeof item.imageUrl === "string" && item.imageUrl.length > 0 && (
                                            <div className="imgs">
                                                <img src={item.imageUrl} alt={item.heading || `Timeline ${index + 1}`} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default TimelineSection;

