// import React, { useEffect, useState, useCallback } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import "./Header.css";
// import "../../assets/css/Responsive/Header_Responsive.css";
// import { fetchGlobalSettings } from "../../api/globalsetting";
// import CheckoutSidebar from "../CheckoutSidebar/CheckoutSidebar";

// import hamburger from "../../assets/images/Header/hamburger.svg";
// import closeicon from "../../assets/images/Header/hamburger_close.svg";
// import rightarrow from "../../assets/images/Header/Arrow Right Up.svg";

// const sanitizeString = (value) => {
//     if (typeof value !== "string") return "";
//     const trimmed = value.trim();
//     return trimmed.length ? trimmed : "";
// };

// const sanitizeImage = (image) => {
//     const url = sanitizeString(image?.url || "");
//     if (!url) return null;
//     return { url, alt: sanitizeString(image?.alt || "") };
// };

// const sanitizeNavLinks = (links) => {
//     if (!Array.isArray(links)) return [];
//     return links
//         .map((item) => {
//             const text = sanitizeString(item?.text || "");
//             const url = sanitizeString(item?.url || "");
//             if (!text || !url) return null;
//             return { text, url };
//         })
//         .filter(Boolean);
// };

// // Helper to check if URL is internal
// const isInternalUrl = (url) => {
//     if (!url || typeof url !== "string") return false;
//     const trimmed = url.trim();
//     if (trimmed.startsWith("/")) return true;
//     if (trimmed.startsWith("mailto:") || trimmed.startsWith("tel:")) return false;
//     try {
//         const urlObj = new URL(trimmed, window.location.origin);
//         return urlObj.origin === window.location.origin;
//     } catch {
//         return false;
//     }
// };

// const sanitizeHeaderData = (apiData) => {
//     if (!apiData) return null;

//     const toplineText = sanitizeString(apiData.topline?.text || "");
//     const logo = sanitizeImage(apiData.header?.logo);
//     const navLinks = sanitizeNavLinks(apiData.header?.nav_links);
//     const buyButtonText = sanitizeString(apiData.header?.buy_button_text || "");
//     const buyButtonUrl = sanitizeString(apiData.header?.buy_button_url || "");

//     return {
//         toplineText,
//         header: {
//             logo,
//             navLinks,
//             buyButton: buyButtonText && buyButtonUrl ? { text: buyButtonText, url: buyButtonUrl } : null,
//         },
//     };
// };

// const hasRenderableContent = (payload) => {
//     if (!payload) return false;
//     const { toplineText, header } = payload;
//     return Boolean(toplineText || header.logo || header.navLinks.length || header.buyButton);
// };

// function Header() {
//     const [data, setData] = useState(null);
//     const [mobileOpen, setMobileOpen] = useState(false);
//     const [showIframe, setShowIframe] = useState(false);
//     const [iframeKey, setIframeKey] = useState(0); // Key to force fresh iframe creation
//     const navigate = useNavigate();

//     useEffect(() => {
//         fetchGlobalSettings()
//             .then((apiData) => {
//                 const sanitized = sanitizeHeaderData(apiData);
//                 setData(hasRenderableContent(sanitized) ? sanitized : null);
//             })
//             .catch((err) => console.error("HEADER API ERROR:", err));
//     }, []);

//     // Function to handle closing the iframe
//     const handleCloseIframe = useCallback(() => {
//         setShowIframe(false);
//         // Increment key to force fresh iframe creation next time
//         setIframeKey(prev => prev + 1);

//         // Refresh page after a short delay to ensure everything works
//         setTimeout(() => {
//             window.location.reload();
//         }, 300);
//     }, []);

//     // Comprehensive cleanup function to restore page interactivity
//     const cleanupAfterIframeClose = useCallback(() => {
//         // Immediately restore body and html styles
//         document.body.style.overflow = '';
//         document.body.style.pointerEvents = '';
//         document.body.style.position = '';
//         document.body.style.width = '';
//         document.body.style.height = '';
//         document.documentElement.style.overflow = '';
//         document.documentElement.style.pointerEvents = '';
//         document.documentElement.style.position = '';

//         // Remove blocking elements and restore interactivity
//         setTimeout(() => {
//             // Remove any blocking elements with high z-index
//             const allElements = Array.from(document.querySelectorAll('*'));
//             allElements.forEach(el => {
//                 try {
//                     const zIndex = window.getComputedStyle(el).zIndex;
//                     const computedZ = parseInt(zIndex, 10);
//                     // Remove elements with very high z-index that might be blocking
//                     if (computedZ >= 99999 &&
//                         el.id !== 'root' &&
//                         el.id !== 'xola-multi-item-checkout-app' &&
//                         !el.classList.contains('header') &&
//                         !el.classList.contains('mobile-nav') &&
//                         el.tagName !== 'IFRAME' &&
//                         el.tagName !== 'SCRIPT' &&
//                         el.tagName !== 'STYLE') {
//                         // Check if it's a direct child of body/html and not in React root
//                         if (el.parentNode === document.body || el.parentNode === document.documentElement) {
//                             const rootElement = document.getElementById('root');
//                             if (!rootElement?.contains(el)) {
//                                 el.remove();
//                             }
//                         }
//                     }
//                 } catch (e) {
//                     // Ignore
//                 }
//             });

//             // Remove any external Xola elements
//             const rootElement = document.getElementById('root');
//             const externalXola = document.querySelectorAll('body > [id*="xola"]:not(#root), body > [class*="xola"]:not(#root)');
//             externalXola.forEach(el => {
//                 try {
//                     if (el && !rootElement?.contains(el) && el.parentNode) {
//                         if (el.parentNode.contains(el)) {
//                             el.remove();
//                         }
//                     }
//                 } catch (e) {
//                     // Ignore
//                 }
//             });

//             // Restore pointer events on all interactive elements
//             const interactiveElements = document.querySelectorAll('a, button, [role="button"], [onclick], [href], input, select, textarea');
//             interactiveElements.forEach(el => {
//                 el.style.pointerEvents = 'auto';
//                 el.style.cursor = '';
//                 el.removeAttribute('disabled');
//                 if (el.getAttribute('tabindex') === '-1') {
//                     el.removeAttribute('tabindex');
//                 }
//             });

//             // Force reflow to ensure styles are applied
//             void document.body.offsetHeight;
//             void document.documentElement.offsetHeight;

//             // Enable scrolling
//             window.scrollTo(0, window.scrollY);
//         }, 50);

//         // Additional cleanup pass after a longer delay
//         setTimeout(() => {
//             document.body.style.overflow = '';
//             document.body.style.pointerEvents = '';
//             document.documentElement.style.overflow = '';
//             document.documentElement.style.pointerEvents = '';
//         }, 200);
//     }, []);

//     // Xola iframe URL
//     const IFRAME_URL = "https://x2-checkout.xola.app/flows/mvp?button=65ca41c9616c241cc600447d&xwm=eyJvcmlnaW4iOiJodHRwczovL3ZhbmNvdXZlcmxvb2tvdXQuY29tIiwiY2hhbm5lbCI6IkQyRUx6M2t6RGMzUnJuNHUifQ~~&canSendPII=true&origin=https%3A%2F%2Fvancouverlookout.com&xdm=true&gaClientId=GA1.1.2141742141.1762434671&xb_session_seller_website=vancouverlookout.com&xb_session_checkout_session_id=692d652709b5ac83f03601c7&xb_session_user_id=6927073338ee7c3016cb8bb3&xb_session_session_id=692d652709b5ac83f03601c5";

//     // Handle iframe open/close lifecycle - listen for Xola close messages
//     useEffect(() => {
//         if (showIframe) {
//             // Listen for postMessage from iframe (Xola sends close messages)
//             const handleMessage = (event) => {
//                 // Check if message is from Xola domain
//                 if (event.origin.includes('xola') ||
//                     event.origin.includes('xola.app') ||
//                     event.origin.includes('xola.com') ||
//                     event.data?.source === 'xola' ||
//                     event.data?.source === 'x2-checkout') {
//                     const data = event.data;
//                     const dataString = typeof data === 'string' ? data.toLowerCase() : '';
//                     const dataType = typeof data === 'object' ? data?.type?.toLowerCase() : '';
//                     const dataAction = typeof data === 'object' ? data?.action?.toLowerCase() : '';

//                     // Detect close messages
//                     if (data === 'close' ||
//                         dataString.includes('close') ||
//                         dataType === 'close' ||
//                         dataAction === 'close' ||
//                         data?.event === 'close' ||
//                         data?.closed === true ||
//                         data?.isClosed === true) {
//                         handleCloseIframe();
//                     }
//                 }
//             };

//             window.addEventListener('message', handleMessage);

//             return () => {
//                 window.removeEventListener('message', handleMessage);
//             };
//         } else {
//             // Cleanup when iframe closes
//             cleanupAfterIframeClose();
//         }
//     }, [showIframe, cleanupAfterIframeClose, handleCloseIframe]);

//     if (!data) return null;

//     const { toplineText, header } = data;
//     const hasLogo = Boolean(header.logo);
//     const hasNavLinks = header.navLinks.length > 0;
//     const hasBuyButton = Boolean(header.buyButton);

//     const openMenu = () => setMobileOpen(true);
//     const closeMenu = () => setMobileOpen(false);


//     return (
//         <>
//             {toplineText && (
//                 <div className="topline">
//                     <div className="canvas">
//                         <p>{toplineText}</p>
//                     </div>
//                 </div>
//             )}

//             <header className="header">
//                 <div className="canvas">
//                     <div className="header-inner">
//                         <div className="navwrap">
//                             {hasLogo && (
//                                 <Link className="brand" to="/">
//                                     <img src={header.logo.url} alt={header.logo.alt || "Logo"} />
//                                 </Link>
//                             )}

//                             <button className="menu-toggle" onClick={openMenu} aria-label="Open Menu">
//                                 <img src={hamburger} alt="Menu" />
//                             </button>

//                             {hasNavLinks && (
//                                 <nav className="nav_links">
//                                     {header.navLinks.map((item, index) => {
//                                         const isInternal = isInternalUrl(item.url);
//                                         return isInternal ? (
//                                             <Link key={`${item.text}-${index}`} to={item.url}>
//                                                 {item.text}
//                                             </Link>
//                                         ) : (
//                                             <a key={`${item.text}-${index}`} href={item.url} target="_blank" rel="noopener noreferrer">
//                                                 {item.text}
//                                             </a>
//                                         );
//                                     })}
//                                 </nav>
//                             )}

//                             {hasBuyButton && (
//                                 <button
//                                     className="buy"
//                                     onClick={() => {
//                                         setIframeKey(prev => prev + 1); // Force fresh iframe
//                                         setShowIframe(true);
//                                     }}
//                                 >
//                                     <span className="text">{header.buyButton.text}</span>
//                                     <span className="btn-img">
//                                         <img src={rightarrow} alt="right arrow" />
//                                     </span>
//                                 </button>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 {(toplineText || hasLogo || hasNavLinks || hasBuyButton) && (
//                     <div className={`mobile-nav ${mobileOpen ? "active" : ""}`} id="mobileNav">
//                         {toplineText && <p className="mobile-hours">{toplineText}</p>}

//                         <div className="mobile-top">
//                             {hasLogo && (
//                                 <img
//                                     src={header.logo.url}
//                                     alt={header.logo.alt || "Mobile Logo"}
//                                     className="mobile-logo"
//                                 />
//                             )}

//                             <button className="close-btn" onClick={closeMenu} aria-label="Close Menu">
//                                 <img src={closeicon} alt="Close" />
//                             </button>
//                         </div>

//                         {(hasNavLinks || hasBuyButton) && (
//                             <div className="mobile-menu-main">
//                                 {hasNavLinks && (
//                                     <ul className="mobile-menu">
//                                         {header.navLinks.map((item, index) => {
//                                             const isInternal = isInternalUrl(item.url);
//                                             return (
//                                                 <li key={`${item.text}-${index}`} className="dropdown">
//                                                     {isInternal ? (
//                                                         <Link to={item.url} onClick={closeMenu}>{item.text}</Link>
//                                                     ) : (
//                                                         <a href={item.url} target="_blank" rel="noopener noreferrer">{item.text}</a>
//                                                     )}
//                                                 </li>
//                                             );
//                                         })}
//                                     </ul>
//                                 )}

//                                 {/* {hasBuyButton && (() => {
//                                     const isInternal = isInternalUrl(header.buyButton.url);
//                                     return isInternal ? (
//                                         <Link to={header.buyButton.url} className="buy mobile-buy" onClick={closeMenu}>
//                                             <span className="text">{header.buyButton.text}</span>
//                                             <span className="btn-img">
//                                                 <img src={rightarrow} alt="right arrow" />
//                                             </span>
//                                         </Link>
//                                     ) : (
//                                         <a href={header.buyButton.url} className="buy mobile-buy" target="_blank" rel="noopener noreferrer">
//                                             <span className="text">{header.buyButton.text}</span>
//                                             <span className="btn-img">
//                                                 <img src={rightarrow} alt="right arrow" />
//                                             </span>
//                                         </a>
//                                     );
//                                 })()} */}

//                                 {hasBuyButton && (
//                                     <button
//                                         className="buy mobile-buy"
//                                         onClick={() => {
//                                             setIframeKey(prev => prev + 1); // Force fresh iframe
//                                             setShowIframe(true);
//                                             closeMenu(); // if needed
//                                         }}
//                                     >
//                                         <span className="text">{header.buyButton.text}</span>
//                                         <span className="btn-img">
//                                             <img src={rightarrow} alt="right arrow" />
//                                         </span>
//                                     </button>
//                                 )}

//                             </div>
//                         )}
//                     </div>
//                 )}
//             </header>

//             {/* Custom Checkout Sidebar */}
//             <CheckoutSidebar
//                 isOpen={showIframe}
//                 onClose={handleCloseIframe}
//                 iframeKey={iframeKey}
//                 iframeUrl={IFRAME_URL}
//             />
//         </>
//     );
// }

// export default Header;










import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Header.css";
import "../../assets/css/Responsive/Header_Responsive.css";
import { fetchGlobalSettings } from "../../api/globalsetting";
import CheckoutSidebar from "../CheckoutSidebar/CheckoutSidebar";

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
    const navLinks = sanitizeNavLinks(apiData.header?.nav_links);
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
    const [iframeKey, setIframeKey] = useState(0); // Key to force fresh iframe creation
    const navigate = useNavigate();

    useEffect(() => {
        fetchGlobalSettings()
            .then((apiData) => {
                const sanitized = sanitizeHeaderData(apiData);
                setData(hasRenderableContent(sanitized) ? sanitized : null);
            })
            .catch((err) => console.error("HEADER API ERROR:", err));
    }, []);

    // Close iframe: hide + bump key so next open is a fresh iframe instance
    const handleCloseIframe = useCallback(() => {
        setShowIframe(false);
        setIframeKey((prev) => prev + 1);
    }, []);

    // Xola iframe URL
    const IFRAME_URL =
        "https://x2-checkout.xola.app/flows/mvp?button=65ca41c9616c241cc600447d&xwm=eyJvcmlnaW4iOiJodHRwczovL3ZhbmNvdXZlcmxvb2tvdXQuY29tIiwiY2hhbm5lbCI6IkQyRUx6M2t6RGMzUnJuNHUifQ~~&canSendPII=true&origin=https%3A%2F%2Fvancouverlookout.com&xdm=true&gaClientId=GA1.1.2141742141.1762434671&xb_session_seller_website=vancouverlookout.com&xb_session_checkout_session_id=692d652709b5ac83f03601c7&xb_session_user_id=6927073338ee7c3016cb8bb3&xb_session_session_id=692d652709b5ac83f03601c5";

    // Handle iframe open/close lifecycle - listen for Xola close messages
    useEffect(() => {
        if (!showIframe) return;

        const handleMessage = (event) => {
            const data = event.data;

            // Check if message is from Xola domain / source
            const fromXola =
                event.origin.includes("xola") ||
                event.origin.includes("xola.app") ||
                event.origin.includes("xola.com") ||
                data?.source === "xola" ||
                data?.source === "x2-checkout";

            if (!fromXola) return;

            const dataString = typeof data === "string" ? data.toLowerCase() : "";
            const dataType = typeof data === "object" ? data?.type?.toLowerCase() : "";
            const dataAction = typeof data === "object" ? data?.action?.toLowerCase() : "";

            const isClose =
                data === "close" ||
                dataString.includes("close") ||
                dataType === "close" ||
                dataAction === "close" ||
                data?.event === "close" ||
                data?.closed === true ||
                data?.isClosed === true;

            if (isClose) {
                handleCloseIframe();
            }
        };

        // Lock scroll when sidebar is open
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        window.addEventListener("message", handleMessage);

        return () => {
            window.removeEventListener("message", handleMessage);
            document.body.style.overflow = prevOverflow;
        };
    }, [showIframe, handleCloseIframe]);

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
                                            <a
                                                key={`${item.text}-${index}`}
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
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
                                        setIframeKey((prev) => prev + 1); // Force fresh iframe
                                        setShowIframe(true); // Open sidebar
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
                                                        <Link to={item.url} onClick={closeMenu}>
                                                            {item.text}
                                                        </Link>
                                                    ) : (
                                                        <a
                                                            href={item.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            {item.text}
                                                        </a>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}

                                {hasBuyButton && (
                                    <button
                                        className="buy mobile-buy"
                                        onClick={() => {
                                            setIframeKey((prev) => prev + 1);
                                            setShowIframe(true);
                                            closeMenu();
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

            {/* Custom Checkout Sidebar */}
            <CheckoutSidebar
                isOpen={showIframe}
                onClose={handleCloseIframe}
                iframeKey={iframeKey}
                iframeUrl={IFRAME_URL}
            />
        </>
    );
}

export default Header;
