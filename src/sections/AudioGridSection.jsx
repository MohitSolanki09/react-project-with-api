import React from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

const AudioGridSection = ({ fields }) => {
    if (!fields) return null;

    const cards = Array.isArray(fields.cards) ? fields.cards : [];

    if (!cards.length) return null;

    // Get flag image URL from API response
    const getFlagUrl = (flag) => {
        if (!flag) return null;
        return flag.url || flag.sizes?.['2048x2048'] || flag.sizes?.large || flag.sizes?.['1536x1536'] || null;
    };

    return (
        <section className="audio-grid aos-fade-up">
            <div className="canvas">
                <div className="audio-grid-inner">
                    {cards.map((card, index) => {
                        const title = sanitize(card.title);
                        const subtitle = sanitize(card.subtitle);
                        const playedCount = sanitize(card.played_count);
                        const source = sanitize(card.source);
                        const flagUrl = getFlagUrl(card.flag);

                        if (!title && !subtitle) return null;

                        return (
                            <div className="audio-card aos-fade-up" key={index} data-card-index={index}>
                                {/* Left Section */}
                                <div className="left">
                                    <div className={`play-btn ${index === 0 ? "red" : ""}`}>
                                        <i className="fa-solid fa-play"></i>
                                    </div>

                                    <div className="text">
                                        {title && <h3>{title}</h3>}
                                        {subtitle && <p>{subtitle}</p>}

                                        {(playedCount || source) && (
                                            <div className="stats">
                                                {playedCount && (
                                                    <span className="played">
                                                        <i className="fa-solid fa-play"></i> {playedCount}
                                                    </span>
                                                )}
                                                {source && (
                                                    <span className="sound">
                                                        <i className="fa-brands fa-soundcloud"></i> {source}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right Section */}
                                <div className="right">
                                    <div className="icons">
                                        {/* Heart Icon */}
                                        <svg width="22" height="19" viewBox="0 0 22 19" fill="none"
                                            xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M9.07239 17.0448C6.28073 14.9572 0.75 10.1847 0.75 5.8899C0.75 3.05121 2.83315 0.75 5.6975 0.75C7.18175 0.75 8.666 1.24475 10.645 3.22375C12.624 1.24475 14.1083 0.75 15.5925 0.75C18.4568 0.75 20.54 3.05121 20.54 5.8899C20.54 10.1847 15.0093 14.9572 12.2176 17.0448C11.2782 17.7472 10.0118 17.7472 9.07239 17.0448Z"
                                                stroke="#777E91" strokeWidth="1.5"
                                                strokeLinecap="round" strokeLinejoin="round"
                                            />
                                        </svg>

                                        {/* Share Icon */}
                                        <svg width="22" height="19" viewBox="0 0 22 19" fill="none"
                                            xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M8.04166 1.75H7C4.05372 1.75 2.58058 1.75 1.66529 2.62868C0.75 3.50736 0.75 4.92157 0.75 7.75V11.75C0.75 14.5784 0.75 15.9926 1.66529 16.8713C2.58058 17.75 4.05372 17.75 7 17.75H11.2066C14.1529 17.75 15.626 17.75 16.5413 16.8713C17.1343 16.302 17.3431 15.5079 17.4166 14.25"
                                                stroke="#777E91" strokeWidth="1.5"
                                                strokeLinecap="round" strokeLinejoin="round"
                                            />
                                            <path
                                                d="M14.8127 4.25V1.10355C14.8127 0.90829 14.9776 0.75 15.181 0.75C15.2786 0.75 15.3723 0.78725 15.4414 0.85355L20.1735 5.39645C20.4094 5.62282 20.5418 5.92986 20.5418 6.25C20.5418 6.57014 20.4094 6.87718 20.1735 7.10355L15.4414 11.6464C15.3723 11.7128 15.2786 11.75 15.181 11.75C14.9776 11.75 14.8127 11.5917 14.8127 11.3964V8.25H11.7617C7.521 8.25 5.9585 11.75 5.9585 11.75V9.25C5.9585 6.48858 8.29035 4.25 11.1668 4.25H14.8127Z"
                                                stroke="#777E91" strokeWidth="1.5"
                                                strokeLinecap="round" strokeLinejoin="round"
                                            />
                                        </svg>
                                    </div>

                                    {flagUrl && (
                                        <div className="audio-tour-img">
                                            <img src={flagUrl} alt={card.flag?.alt || "Flag"} className="audio-flag" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default AudioGridSection;

