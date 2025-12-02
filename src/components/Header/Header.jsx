import React, { useEffect, useState, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Header.css";
import "../../assets/css/Responsive/Header_Responsive.css";
import { fetchGlobalSettings } from "../../api/globalsetting";

import hamburger from "../../assets/images/Header/hamburger.svg";
import closeicon from "../../assets/images/Header/hamburger_close.svg";
import rightarrow from "../../assets/images/Header/Arrow Right Up.svg";

const sanitizeString = (value) => {
    if (typeof value !== "string") return "";
    const trimmed = value.trim();
    return trimmed.length ? trimmed : "";
};

const sanitizeImage = (image) => {
    const url = sanitizeString(image?.url || "");
    if (!url) return null;
    return { url, alt: sanitizeString(image?.alt || "") };
};

const sanitizeNavLinks = (links) => {
    if (!Array.isArray(links)) return [];
    return links
        .map((item) => {
            const text = sanitizeString(item?.text || "");
            const url = sanitizeString(item?.url || "");
            if (!text || !url) return null;
            return { text, url };
        })
        .filter(Boolean);
};

const OVERRIDE_NAV_LINKS = [
    { text: "About", url: "/about" },
    { text: "Plan Your Visit", url: "/hours" },
    { text: "Private Rentals", url: "/event" },
    { text: "Contact", url: "/contact" },
];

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

const sanitizeHeaderData = (apiData) => {
    if (!apiData) return null;

    const toplineText = sanitizeString(apiData.topline?.text || "");
    const logo = sanitizeImage(apiData.header?.logo);
    const navLinks = OVERRIDE_NAV_LINKS.length
        ? OVERRIDE_NAV_LINKS
        : sanitizeNavLinks(apiData.header?.nav_links);
    const buyButtonText = sanitizeString(apiData.header?.buy_button_text || "");
    const buyButtonUrl = sanitizeString(apiData.header?.buy_button_url || "");

    return {
        toplineText,
        header: {
            logo,
            navLinks,
            buyButton: buyButtonText && buyButtonUrl ? { text: buyButtonText, url: buyButtonUrl } : null,
        },
    };
};

const hasRenderableContent = (payload) => {
    if (!payload) return false;
    const { toplineText, header } = payload;
    return Boolean(toplineText || header.logo || header.navLinks.length || header.buyButton);
};

function Header() {
    const [data, setData] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [showIframe, setShowIframe] = useState(false);
    const navigate = useNavigate();
    const cleanupTimeoutRef = useRef(null);

    useEffect(() => {
        fetchGlobalSettings()
            .then((apiData) => {
                const sanitized = sanitizeHeaderData(apiData);
                setData(hasRenderableContent(sanitized) ? sanitized : null);
            })
            .catch((err) => console.error("HEADER API ERROR:", err));
    }, []);

    // Comprehensive cleanup function to restore page interactivity
    const cleanupAfterIframeClose = useCallback(() => {
        // Clear any pending timeouts
        if (cleanupTimeoutRef.current) {
            clearTimeout(cleanupTimeoutRef.current);
        }

        // STEP 1: Force remove ALL iframe elements from DOM immediately
        const existingIframes = document.querySelectorAll('#xola-multi-item-checkout-app, iframe[id*="xola"], iframe[src*="xola"], iframe');
        existingIframes.forEach(iframe => {
            try {
                if (iframe) {
                    // Remove all event listeners by cloning
                    const newIframe = iframe.cloneNode(false);
                    if (iframe.parentNode) {
                        iframe.parentNode.replaceChild(newIframe, iframe);
                        newIframe.remove();
                    } else {
                        iframe.remove();
                    }
                }
            } catch (e) {
                // Force remove even if there are errors
                try {
                    if (iframe && iframe.parentNode) {
                        iframe.parentNode.removeChild(iframe);
                    }
                } catch (e2) {
                    // Ignore
                }
            }
        });

        // STEP 2: IMMEDIATELY restore ALL body and html styles
        const bodyStyles = ['overflow', 'position', 'width', 'height', 'paddingRight', 'marginRight', 'touchAction', 'userSelect', 'webkitOverflowScrolling', 'pointerEvents'];
        bodyStyles.forEach(prop => {
            document.body.style[prop] = '';
        });

        const htmlStyles = ['overflow', 'position', 'height', 'pointerEvents'];
        htmlStyles.forEach(prop => {
            document.documentElement.style[prop] = '';
        });

        // STEP 3: Remove ALL blocking elements with high z-index
        const allElements = Array.from(document.querySelectorAll('*'));
        allElements.forEach(el => {
            try {
                const zIndex = window.getComputedStyle(el).zIndex;
                if ((zIndex === '99999' || zIndex === '999999' || zIndex === '100000') &&
                    el.id !== 'xola-multi-item-checkout-app' &&
                    el.tagName !== 'IFRAME' &&
                    !el.classList.contains('header') &&
                    !el.classList.contains('mobile-nav')) {
                    el.remove();
                }
            } catch (e) {
                // Ignore
            }
        });

        // STEP 4: Restore ALL interactive elements immediately
        const interactiveSelectors = ['a', 'button', '[role="button"]', '[onclick]', 'Link', '[href]'];
        interactiveSelectors.forEach(selector => {
            try {
                const elements = document.querySelectorAll(selector);
                elements.forEach(el => {
                    el.style.pointerEvents = 'auto';
                    el.style.cursor = '';
                    el.style.opacity = '';
                    el.style.visibility = '';
                    el.style.zIndex = '';
                    el.style.position = '';
                    el.removeAttribute('disabled');
                    el.removeAttribute('aria-disabled');
                    el.removeAttribute('tabindex');
                });
            } catch (e) {
                // Ignore
            }
        });

        // STEP 5: Force React Router to re-initialize
        window.history.pushState({}, '', window.location.href);
        window.dispatchEvent(new PopStateEvent('popstate'));
        window.dispatchEvent(new Event('hashchange'));
        window.dispatchEvent(new Event('resize'));
        window.dispatchEvent(new Event('scroll'));
        window.dispatchEvent(new Event('focus'));
        
        // STEP 6: Force focus and scrolling
        if (document.activeElement && document.activeElement.tagName === 'IFRAME') {
            document.body.focus();
            setTimeout(() => document.body.blur(), 0);
        }

        // Force reflows
        void document.body.offsetHeight;
        void document.documentElement.offsetHeight;
        void document.body.scrollTop;
        void window.scrollY;

        // Enable scrolling
        window.scrollTo(0, window.scrollY);

        // STEP 7: Final cleanup pass after a delay
        cleanupTimeoutRef.current = setTimeout(() => {
            // One more aggressive pass
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            
            // Re-enable all navigation
            const allLinks = document.querySelectorAll('a[href]');
            allLinks.forEach(link => {
                link.style.pointerEvents = 'auto';
                link.style.cursor = 'pointer';
            });

            // Force React Router Links to work
            const routerLinks = document.querySelectorAll('a[href^="/"]');
            routerLinks.forEach(link => {
                link.style.pointerEvents = 'auto';
                link.style.cursor = 'pointer';
            });

            // Final reflow
            void document.body.offsetHeight;
            
            // Trigger one more event
            window.dispatchEvent(new Event('popstate'));
        }, 100);
    }, []);

    // Handle cleanup when iframe closes - IMMEDIATE and AGGRESSIVE
    useEffect(() => {
        if (!showIframe) {
            // IMMEDIATE synchronous cleanup
            cleanupAfterIframeClose();

            // Use requestAnimationFrame for immediate execution
            requestAnimationFrame(() => {
                cleanupAfterIframeClose();
            });

            // Multiple cleanup passes to ensure everything is restored
            const timeout1 = setTimeout(() => {
                cleanupAfterIframeClose();
            }, 10);

            const timeout2 = setTimeout(() => {
                cleanupAfterIframeClose();
            }, 50);

            const timeout3 = setTimeout(() => {
                cleanupAfterIframeClose();
            }, 150);

            const timeout4 = setTimeout(() => {
                cleanupAfterIframeClose();
            }, 300);

            return () => {
                clearTimeout(timeout1);
                clearTimeout(timeout2);
                clearTimeout(timeout3);
                clearTimeout(timeout4);
                if (cleanupTimeoutRef.current) {
                    clearTimeout(cleanupTimeoutRef.current);
                }
            };
        }
    }, [showIframe, cleanupAfterIframeClose]);

    // Detect when iframe closes to update state without page refresh
    useEffect(() => {
        if (!showIframe) {
            return;
        }

        // Prevent body scroll when iframe is open
        const originalOverflow = document.body.style.overflow;
        const originalPosition = document.body.style.position;
        document.body.style.overflow = 'hidden';

        // Listen for postMessage from iframe (Xola sends close messages)
        const handleMessage = (event) => {
            // Check if message is from Xola domain - be more permissive
            if (event.origin.includes('xola') || 
                event.origin.includes('xola.app') || 
                event.origin.includes('xola.com') ||
                event.data?.source === 'xola') {
                // Common close message patterns - be more permissive
                const data = event.data;
                if (data === 'close' ||
                    data?.type === 'close' ||
                    data?.action === 'close' ||
                    data?.event === 'close' ||
                    data?.message === 'close' ||
                    data?.command === 'close' ||
                    data?.closed === true ||
                    data?.isClosed === true ||
                    (typeof data === 'object' && Object.keys(data).length === 0)) {
                    setShowIframe(false);
                    // Immediate cleanup
                    requestAnimationFrame(() => {
                        cleanupAfterIframeClose();
                    });
                }
            }
        };

        // Check if iframe is removed from DOM or hidden
        const checkIframeStatus = () => {
            const iframe = document.getElementById('xola-multi-item-checkout-app');
            if (iframe) {
                const styles = window.getComputedStyle(iframe);
                const rect = iframe.getBoundingClientRect();
                // If iframe is hidden, removed, or has zero dimensions, close it
                if (styles.display === 'none' ||
                    styles.visibility === 'hidden' ||
                    !iframe.parentNode ||
                    rect.width === 0 ||
                    rect.height === 0 ||
                    styles.opacity === '0' ||
                    styles.zIndex === '0' ||
                    styles.zIndex === '-1') {
                    setShowIframe(false);
                    // Immediate cleanup using requestAnimationFrame
                    requestAnimationFrame(() => {
                        cleanupAfterIframeClose();
                    });
                }
            } else if (showIframe) {
                // Iframe was removed from DOM - close immediately
                setShowIframe(false);
                // Immediate cleanup using requestAnimationFrame
                requestAnimationFrame(() => {
                    cleanupAfterIframeClose();
                });
            }
        };

        // MutationObserver to detect if iframe is removed or modified
        const observer = new MutationObserver(checkIframeStatus);
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['style', 'class']
        });

        // Handle Escape key to close iframe
        const handleEscape = (e) => {
            if (e.key === 'Escape' && showIframe) {
                setShowIframe(false);
            }
        };

        // More frequent check as backup (every 100ms for faster detection)
        const intervalId = setInterval(checkIframeStatus, 100);

        window.addEventListener('message', handleMessage);
        window.addEventListener('keydown', handleEscape);

        return () => {
            window.removeEventListener('message', handleMessage);
            window.removeEventListener('keydown', handleEscape);
            observer.disconnect();
            clearInterval(intervalId);
            // Restore body styles
            document.body.style.overflow = originalOverflow;
            document.body.style.position = originalPosition;
            // Cleanup when effect unmounts
            cleanupAfterIframeClose();
        };
    }, [showIframe, cleanupAfterIframeClose]);

    // Force re-render to ensure links are clickable after iframe closes
    const [, forceUpdate] = useState({});
    const triggerUpdate = () => forceUpdate({});

    // When iframe closes, trigger a re-render to ensure all links work
    useEffect(() => {
        if (!showIframe) {
            // Small delay to ensure cleanup completes first
            const timer = setTimeout(() => {
                triggerUpdate();
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [showIframe]);

    if (!data) return null;

    const { toplineText, header } = data;
    const hasLogo = Boolean(header.logo);
    const hasNavLinks = header.navLinks.length > 0;
    const hasBuyButton = Boolean(header.buyButton);

    const openMenu = () => setMobileOpen(true);
    const closeMenu = () => setMobileOpen(false);


    return (
        <>
            {toplineText && (
                <div className="topline">
                    <div className="canvas">
                        <p>{toplineText}</p>
                    </div>
                </div>
            )}

            <header className="header">
                <div className="canvas">
                    <div className="header-inner">
                        <div className="navwrap">
                            {hasLogo && (
                                <Link className="brand" to="/">
                                    <img src={header.logo.url} alt={header.logo.alt || "Logo"} />
                                </Link>
                            )}

                            <button className="menu-toggle" onClick={openMenu} aria-label="Open Menu">
                                <img src={hamburger} alt="Menu" />
                            </button>

                            {hasNavLinks && (
                                <nav className="nav_links">
                                    {header.navLinks.map((item, index) => {
                                        const isInternal = isInternalUrl(item.url);
                                        return isInternal ? (
                                            <Link key={`${item.text}-${index}`} to={item.url}>
                                                {item.text}
                                            </Link>
                                        ) : (
                                            <a key={`${item.text}-${index}`} href={item.url} target="_blank" rel="noopener noreferrer">
                                                {item.text}
                                            </a>
                                        );
                                    })}
                                </nav>
                            )}

                            {hasBuyButton && (
                                <button
                                    className="buy"
                                    onClick={() => {
                                        setShowIframe(true);
                                    }}
                                >
                                    <span className="text">{header.buyButton.text}</span>
                                    <span className="btn-img">
                                        <img src={rightarrow} alt="right arrow" />
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {(toplineText || hasLogo || hasNavLinks || hasBuyButton) && (
                    <div className={`mobile-nav ${mobileOpen ? "active" : ""}`} id="mobileNav">
                        {toplineText && <p className="mobile-hours">{toplineText}</p>}

                        <div className="mobile-top">
                            {hasLogo && (
                                <img
                                    src={header.logo.url}
                                    alt={header.logo.alt || "Mobile Logo"}
                                    className="mobile-logo"
                                />
                            )}

                            <button className="close-btn" onClick={closeMenu} aria-label="Close Menu">
                                <img src={closeicon} alt="Close" />
                            </button>
                        </div>

                        {(hasNavLinks || hasBuyButton) && (
                            <div className="mobile-menu-main">
                                {hasNavLinks && (
                                    <ul className="mobile-menu">
                                        {header.navLinks.map((item, index) => {
                                            const isInternal = isInternalUrl(item.url);
                                            return (
                                                <li key={`${item.text}-${index}`} className="dropdown">
                                                    {isInternal ? (
                                                        <Link to={item.url} onClick={closeMenu}>{item.text}</Link>
                                                    ) : (
                                                        <a href={item.url} target="_blank" rel="noopener noreferrer">{item.text}</a>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}

                                {/* {hasBuyButton && (() => {
                                    const isInternal = isInternalUrl(header.buyButton.url);
                                    return isInternal ? (
                                        <Link to={header.buyButton.url} className="buy mobile-buy" onClick={closeMenu}>
                                            <span className="text">{header.buyButton.text}</span>
                                            <span className="btn-img">
                                                <img src={rightarrow} alt="right arrow" />
                                            </span>
                                        </Link>
                                    ) : (
                                        <a href={header.buyButton.url} className="buy mobile-buy" target="_blank" rel="noopener noreferrer">
                                            <span className="text">{header.buyButton.text}</span>
                                            <span className="btn-img">
                                                <img src={rightarrow} alt="right arrow" />
                                            </span>
                                        </a>
                                    );
                                })()} */}

                                {hasBuyButton && (
                                    <button
                                        className="buy mobile-buy"
                                        onClick={() => {
                                            setShowIframe(true);
                                            closeMenu(); // if needed
                                        }}
                                    >
                                        <span className="text">{header.buyButton.text}</span>
                                        <span className="btn-img">
                                            <img src={rightarrow} alt="right arrow" />
                                        </span>
                                    </button>
                                )}

                            </div>
                        )}
                    </div>
                )}
            </header>
            {/* 👇 IFRAME - Uses built-in styles from iframe itself */}
            {showIframe && (
                <iframe
                    key="xola-iframe"
                    id="xola-multi-item-checkout-app"
                    src="https://x2-checkout.xola.app/flows/mvp?button=65ca41c9616c241cc600447d&amp;xwm=eyJvcmlnaW4iOiJodHRwczovL3ZhbmNvdXZlcmxvb2tvdXQuY29tIiwiY2hhbm5lbCI6IkQyRUx6M2t6RGMzUnJuNHUifQ~~&amp;canSendPII=true&amp;origin=https%3A%2F%2Fvancouverlookout.com&amp;xdm=true&amp;gaClientId=GA1.1.2141742141.1762434671&amp;xb_session_seller_website=vancouverlookout.com&amp;xb_session_checkout_session_id=692d652709b5ac83f03601c7&amp;xb_session_user_id=6927073338ee7c3016cb8bb3&amp;xb_session_session_id=692d652709b5ac83f03601c5"
                    frameBorder="0"
                    allow="payment"
                    allowpaymentrequest="true"
                    style={{
                        position: 'fixed',
                        left: '0px',
                        right: '0px',
                        top: '0px',
                        margin: '0px auto',
                        zIndex: 99999,
                        width: '100%',
                        height: '100%',
                        overflow: 'hidden auto'
                    }}
                    onLoad={() => {
                        // Listen for iframe close events
                        try {
                            const iframe = document.getElementById('xola-multi-item-checkout-app');
                            if (iframe && iframe.contentWindow) {
                                // Try to detect when iframe tries to close
                                iframe.contentWindow.addEventListener('beforeunload', () => {
                                    setShowIframe(false);
                                });
                            }
                        } catch (e) {
                            // Cross-origin restrictions - ignore
                        }
                    }}
                ></iframe>
            )}
        </>
    );
}

export default Header;









