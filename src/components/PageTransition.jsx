import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const PageTransition = ({ children }) => {
    const location = useLocation();
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [displayChildren, setDisplayChildren] = useState(children);

    useEffect(() => {
        // Immediately scroll to top to prevent glitch
        window.scrollTo({
            top: 0,
            behavior: 'instant'
        });

        // Start transition out
        setIsTransitioning(true);

        // After fade out, update content and fade in
        const timer = setTimeout(() => {
            setDisplayChildren(children);
            setIsTransitioning(false);
        }, 200); // Transition duration

        return () => clearTimeout(timer);
    }, [location.pathname, children]);

    return (
        <div className={`page-transition ${isTransitioning ? 'fade-out' : 'fade-in'}`}>
            {displayChildren}
        </div>
    );
};

export default PageTransition;

