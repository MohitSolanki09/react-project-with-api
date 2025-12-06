// import React, { useMemo } from "react";

// const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

// const EventHeroSection = ({ fields }) => {
//     const sanitizedData = useMemo(() => {
//         if (!fields) return null;

//         const heading = sanitize(fields.heading || "");
//         const description = sanitize(fields.description || "");

//         const hasContent = heading || description;
//         if (!hasContent) return null;

//         return { heading, description };
//     }, [fields]);

//     if (!sanitizedData) return null;

//     const { heading, description } = sanitizedData;
//     const imageUrl = fields?.background_image?.url || "";
//     const sectionStyle = imageUrl
//         ? {
//             backgroundImage: `url(${imageUrl})`,
//             backgroundSize: 'cover',
//             backgroundPosition: 'center',
//             backgroundRepeat: 'no-repeat'
//         }
//         : {};

//     return (
//         <div className="canvas event-sec-1">
//             <section className="event_hero">
//                 <div className="event_hero_image" style={sectionStyle}>
//                     <div className="container">
//                         <div className="overlay-content">
//                             {heading && <h1 className="banner-heading">{heading}</h1>}
//                             {description && <p>{description}</p>}
//                         </div>
//                     </div>
//                 </div>
//             </section>
//         </div>
//     );
// };

// export default EventHeroSection;




import React, { useMemo } from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const EventHeroSection = ({ fields }) => {
    const sanitizedData = useMemo(() => {
        if (!fields) return null;

        const heading = sanitize(fields.heading || "");
        const description = sanitize(fields.description || "");

        const hasContent = heading || description;
        if (!hasContent) return null;

        return { heading, description };
    }, [fields]);

    if (!sanitizedData) return null;

    const { heading, description } = sanitizedData;

    // API images
    const desktopImg = fields?.background_image?.url || "";
    const mobileImg = fields?.background_image_mobile?.url || "";

    return (
        <div className="canvas event-sec-1">
            <section className="event_hero">
                <div className="event_hero_inner">

                    <div
                        className="event_hero_image"
                        style={{
                            backgroundImage: `url(${desktopImg})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            backgroundRepeat: "no-repeat"
                        }}
                    >
                        {/* Mobile override */}
                        <style>
                            {`
                        @media (max-width: 768px) {
                            .event_hero_image {
                                background-image: url(${mobileImg}) !important;
                            }
                        }
                        `}
                        </style>

                        <div className="container">
                            <div className="overlay-content">
                                {heading && <h1 className="banner-heading">{heading}</h1>}
                                {description && <p>{description}</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default EventHeroSection;
