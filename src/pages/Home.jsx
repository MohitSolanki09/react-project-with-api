import React, { useEffect, useState } from "react";
import "slick-carousel";
import "../assets/css/pages/Home.css";
import "../assets/css/Responsive/Home_Responsive.css";
import { fetchPageBySlug } from "../api/pages";
import { fetchHomePage } from "../api/homepage";
import PageSections from "../sections/PageSections";

const HOME_SLUG = "home-page";

// Enhanced AOS (Animate On Scroll) hook with stagger support - CareKernel style
const useAOS = (sections, loading) => {
    useEffect(() => {
        if (!sections || sections.length === 0 || loading) return;

        let observer = null;
        const observedElements = [];

        const timer = setTimeout(() => {
            const observerOptions = {
                threshold: 0.15,
                rootMargin: '0px 0px -100px 0px'
            };

            observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    requestAnimationFrame(() => {
                        if (entry.isIntersecting) {
                            const section = entry.target;
                            
                            // Animate the section itself
                            if (!section.classList.contains('aos-animate')) {
                                section.classList.add('aos-animate');
                            }

                            // Trigger stagger animation for all child elements in this section
                            const staggerElements = section.querySelectorAll('[data-stagger-index]');
                            staggerElements.forEach((el, idx) => {
                                // Add small delay to ensure parent animation starts first
                                setTimeout(() => {
                                    el.classList.add('stagger-animate');
                                }, idx * 10);
                            });
                        }
                    });
                });
            }, observerOptions);

            // Observe all sections with AOS classes
            const sectionsToObserve = document.querySelectorAll('.aos-fade-up');
            sectionsToObserve.forEach((element) => {
                if (!element.classList.contains('aos-animate')) {
                    // Check if section is already in view on page load
                    const rect = element.getBoundingClientRect();
                    const isInView = rect.top < window.innerHeight * 0.8 && rect.bottom > 0;
                    
                    if (isInView) {
                        // Section is already visible, trigger animation immediately
                        element.classList.add('aos-animate');
                        const staggerElements = element.querySelectorAll('[data-stagger-index]');
                        staggerElements.forEach((el, idx) => {
                            setTimeout(() => {
                                el.classList.add('stagger-animate');
                            }, idx * 10);
                        });
                    } else {
                        // Section not in view, observe it
                        observer.observe(element);
                        observedElements.push(element);
                    }
                }
            });
        }, 100);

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

export default function Home() {
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Set page title
    useEffect(() => {
        document.title = "Home | Vancouver Lookout";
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
                const res = await fetchPageBySlug(HOME_SLUG);
                applySections(res);
            } catch (primaryError) {
                console.error("HOME PAGE API ERROR (slug):", primaryError);

                try {
                    const fallbackRes = await fetchHomePage();
                    applySections(fallbackRes);
                } catch (fallbackError) {
                    console.error("HOME PAGE API FALLBACK ERROR:", fallbackError);
                    handleError("Unable to load the page at the moment.");
                }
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
