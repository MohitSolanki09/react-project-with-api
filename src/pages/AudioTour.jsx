import React, { useEffect, useState } from "react";
import "../assets/css/pages/AudioTour.css";
import "../assets/css/Responsive/AudioTour_Responsive.css";
import { fetchPageBySlug } from "../api/pages";
import PageSections from "../sections/PageSections";

const AUDIO_TOUR_SLUG = "audio-tour";

// AOS (Animate On Scroll) hook
const useAOS = (sections, loading) => {
    useEffect(() => {
        if (!sections || sections.length === 0 || loading) return;

        let observer = null;
        const observedElements = [];

        const timer = setTimeout(() => {
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -80px 0px'
            };

            observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    requestAnimationFrame(() => {
                        if (entry.isIntersecting) {
                            if (!entry.target.classList.contains('aos-animate')) {
                                entry.target.classList.add('aos-animate');
                            }
                        }
                    });
                });
            }, observerOptions);

            const sectionsToObserve = document.querySelectorAll('.aos-fade-up');
            sectionsToObserve.forEach((element) => {
                if (!element.classList.contains('aos-animate')) {
                    observer.observe(element);
                    observedElements.push(element);
                }
            });
        }, 50);

        return () => {
            clearTimeout(timer);
            if (observer) {
                observedElements.forEach((element) => {
                    if (element) observer.unobserve(element);
                });
            }
        };
    }, [sections, loading]);
};

export default function AudioTour() {
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Set page title
    useEffect(() => {
        document.title = "Audio Tour | Vancouver Lookout";
    }, []);

    // Initialize AOS animations
    useAOS(sections, loading);

    useEffect(() => {
        let isMounted = true;

        const applySections = (payload) => {
            if (!isMounted) return;
            const nextSections = Array.isArray(payload?.page_sections) ? payload.page_sections : [];
            setSections(nextSections);
            setError(null);
            setLoading(false);
        };

        const handleError = (message) => {
            if (!isMounted) return;
            setError(message);
            setSections([]);
            setLoading(false);
        };

        const loadPage = async () => {
            try {
                const res = await fetchPageBySlug(AUDIO_TOUR_SLUG);
                applySections(res);
            } catch (err) {
                console.error("AUDIO TOUR PAGE API ERROR:", err);
                handleError("Unable to load the page at the moment.");
            }
        };

        loadPage();

        return () => {
            isMounted = false;
        };
    }, []);

    if (loading) {
        return <div className="page-loading">Loading...</div>;
    }

    if (!sections.length) {
        return (
            <div className="page-error">
                {error || "No sections available for this page."}
            </div>
        );
    }

    return (
        <div>
            {error && <div className="page-error">{error}</div>}
            <PageSections sections={sections} animateHero={true} />
        </div>
    );
}
