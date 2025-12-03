import React from "react";
import layoutRegistry from "./layoutRegistry";

const PageSections = ({ sections, animateHero = false }) => {
    if (!Array.isArray(sections) || sections.length === 0) {
        return null;
    }

    return sections.map((section, index) => {
        const layout = section?.layout;
        const fields = section?.fields;
        const Component = layoutRegistry[layout];

        if (!Component || !fields) return null;

        const sectionId = `${layout}-${index}`;

        // Check if this is a hero/banner section
        const isHero = layout === 'hero' || layout === 'about_hero' || layout === 'event_hero' || layout === 'audio_tour_hero';
        
        // Exclude AOS from social slider section (FrameSliderSection) - it needs to be visible for Slick to initialize
        const isSliderSection = layout === 'social';
        const aosClass = isSliderSection ? '' : (isHero ? 'aos-fade-up aos-hero' : 'aos-fade-up');

        return (
            <div key={sectionId} className={`page-section ${aosClass}`} data-section-index={index}>
                <Component
                    fields={fields}
                    layout={layout}
                    sectionId={sectionId}
                    index={index}
                />
            </div>
        );
    });
};

export default PageSections;

