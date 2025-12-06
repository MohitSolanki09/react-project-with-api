import React from "react";
import caretRight from "../assets/images/Home/CaretRight.svg";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const HeroSection = ({ fields }) => {
    if (!fields) return null;

    const hoursTitle = sanitize(fields.hours_title);
    const hoursSubtitle = sanitize(fields.hours_subtitle);
    const alertDates = sanitize(fields.alert_dates);

    const alertTiming = Array.isArray(fields.alert_timing)
        ? fields.alert_timing
            .map((item) => sanitize(item?.text))
            .filter(Boolean)
        : [];

    const listItems = Array.isArray(fields.list_items)
        ? fields.list_items.filter(
            (item) =>
                sanitize(item?.title) ||
                sanitize(item?.description) ||
                item?.icon?.url
        )
        : [];

    if (!hoursTitle && !hoursSubtitle && !listItems.length) return null;

    // Extract background image URL
    // const backgroundImage = fields.background_image?.sizes?.['2048x2048'] ||
    //     fields.background_image?.url ||
    //     fields.background_image?.sizes?.large ||
    //     fields.background_image?.sizes?.['1536x1536'] ||
    //     null;

    // const sectionStyle = backgroundImage
    //     ? {
    //         backgroundImage: `url(${backgroundImage})`,
    //         backgroundSize: 'cover',
    //         backgroundPosition: 'center',
    //         backgroundRepeat: 'no-repeat'
    //     }
    //     : {};

    const backgroundImage = fields?.background_image?.url || null;

    const sectionStyle = backgroundImage
        ? {
            backgroundImage: `url(${backgroundImage})`,
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
        }
        : {};



    return (
        <section className="hero">
            <div className="canvas">
                <div className="hero-inner" style={sectionStyle}>
                    <div className="hero-inner-inner">
                        <aside className="hours-card" aria-labelledby="hoursTitle" data-stagger-index="0">

                            <div className="hours-title" data-stagger-index="1">
                                {hoursTitle && <h2 id="hoursTitle">{hoursTitle}</h2>}
                                {hoursSubtitle && <p className="hc-sub">{hoursSubtitle}</p>}
                            </div>

                            {(alertDates || alertTiming.length) && (
                                <div className="hc-alert" data-stagger-index="2">
                                    {alertTiming.length > 0 && (
                                        <div className="dates">
                                            <p>
                                                Early closure ({alertTiming.length})
                                            </p>
                                        </div>
                                    )}

                                    <div className="timing">
                                        {alertTiming.map((text, index) => (
                                            <p key={`${text}-${index}`}>
                                                {alertDates && `${alertDates}, `}{text}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* {listItems.length > 0 && (
                                <ul className="hc-list">
                                    {listItems.map((item, index) => (
                                        <li key={`${item.title || "item"}-${index}`}>
                                            <div className="icon">
                                                {item.icon?.url && (
                                                    <img src={item.icon.url} alt={item.icon.alt || item.title || "Item icon"} />
                                                )}
                                            </div>

                                            <div className="info">
                                                {sanitize(item.title) && <strong>{item.title}</strong>}
                                                {sanitize(item.description) && <span>{item.description}</span>}
                                            </div>

                                            <div className="side-arrow">
                                                <img src={caretRight} alt="Arrow icon" />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )} */}

                            {listItems.length > 0 && (
                                <ul className="hc-list">
                                    {listItems.map((item, index) => {

                                        // Assign link based on order
                                        let link = "#";
                                        if (index === 0) link = "/hours";       // 1st li
                                        if (index === 1) link = "#";     // 2nd li
                                        if (index === 2) link = "/about";       // 3rd li

                                        return (
                                            <a
                                                key={`${item.title || "item"}-${index}`}
                                                href={link}
                                                className="hc-link-wrapper"
                                                data-stagger-index={3 + index}
                                            >
                                                <li>
                                                    <div className="icon">
                                                        {item.icon?.url && (
                                                            <img
                                                                src={item.icon.url}
                                                                alt={item.icon.alt || item.title || "Item icon"}
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="info">
                                                        {sanitize(item.title) && <strong>{item.title}</strong>}
                                                        {sanitize(item.description) && <span>{item.description}</span>}
                                                    </div>

                                                    <div className="side-arrow">
                                                        <img src={caretRight} alt="Arrow icon" />
                                                    </div>
                                                </li>
                                            </a>
                                        );
                                    })}
                                </ul>
                            )}


                        </aside>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;

