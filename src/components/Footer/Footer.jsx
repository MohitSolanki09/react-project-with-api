import React, { useEffect, useMemo, useState } from "react";
import "./Footer.css";
// import '../../assets/css/Responsive/Header_Responsive.css'
import { fetchGlobalSettings } from "../../api/globalsetting";

const sanitizeString = (value) => {
    if (typeof value !== "string") return "";
    const trimmed = value.trim();
    return trimmed.length ? trimmed : "";
};

const sanitizeImage = (image) => {
    const url = sanitizeString(image?.url || "");
    if (!url) return null;
    return {
        url,
        alt: sanitizeString(image?.alt || ""),
    };
};

const sanitizeSocialIcons = (icons) => {
    if (!Array.isArray(icons)) return [];

    return icons
        .map((item) => {
            const icon = sanitizeImage(item?.icon);
            if (!icon) return null;
            return {
                url: sanitizeString(item?.url || ""),
                icon,
            };
        })
        .filter(Boolean);
};

function Footer() {
    const [footer, setFooter] = useState(null);

    useEffect(() => {
        let isMounted = true;

        fetchGlobalSettings()
            .then((res) => {
                if (!isMounted || !res?.footer) return;

                const apiFooter = res.footer;
                const sanitizedFooter = {
                    email: sanitizeString(apiFooter.email),
                    support_email: sanitizeString(apiFooter.support_email),
                    address: sanitizeString(apiFooter.address),
                    map_url: sanitizeString(apiFooter.map_url),
                    privacy_policy_url: sanitizeString(apiFooter.privacy_policy_url),
                    privacy_policy_text: sanitizeString(apiFooter.privacy_policy_text),
                    copyright: sanitizeString(apiFooter.copyright),
                    logo: sanitizeImage(apiFooter.logo),
                    map_image: sanitizeImage(apiFooter.map_image),
                    map_image_mobile: sanitizeImage(apiFooter.map_image_mobile),
                    social_icons: sanitizeSocialIcons(apiFooter.social_icons),
                };

                setFooter(sanitizedFooter);
            })
            .catch((err) => console.error("FOOTER API ERROR:", err));

        return () => {
            isMounted = false;
        };
    }, []);

    const addressLines = useMemo(() => {
        if (!footer?.address) return [];
        return footer.address.split(/\r?\n/).filter(Boolean);
    }, [footer?.address]);

    if (!footer) return null;

    const hasEmail = Boolean(footer.email);
    const hasSupport = Boolean(footer.support_email);
    const hasAddress = addressLines.length > 0;
    const hasContactBlocks = hasEmail || hasSupport || hasAddress;
    const hasSocial = Array.isArray(footer.social_icons) && footer.social_icons.length > 0;
    const hasMapAssets = footer.map_url || footer.map_image?.url || footer.map_image_mobile?.url;
    const hasFooterBottom = (footer.privacy_policy_url && footer.privacy_policy_text) || footer.copyright;

    return (
        <footer className="footer">
            <div className="canvas">
                <div className="footer-card">
                    <div className="footer-inner">
                        <div className="footer-wrapper">

                            {/* LEFT SIDE */}
                            <div className="footer-left">

                                {/* Logo */}
                                {footer.logo?.url && (
                                    <div className="f-brand">
                                        <img
                                            src={footer.logo.url}
                                            alt={footer.logo.alt || "Footer Logo"}
                                        />
                                    </div>
                                )}

                                {/* Contact Blocks */}
                                {hasContactBlocks && (
                                    <div className="main-block">
                                        {hasEmail && (
                                            <div className="f-block">
                                                <span className="f-label">EMAIL</span>
                                                <a className="f-link" href={`mailto:${footer.email}`}>
                                                    {footer.email}
                                                </a>
                                            </div>
                                        )}

                                        {hasSupport && (
                                            <div className="f-block">
                                                <span className="f-label">SUPPORT</span>
                                                <a
                                                    className="f-link"
                                                    href={`mailto:${footer.support_email}`}
                                                >
                                                    {footer.support_email}
                                                </a>
                                            </div>
                                        )}

                                        {hasAddress && (
                                            <div className="f-block">
                                                <span className="f-label">ADDRESS</span>
                                                <p className="f-text">
                                                    {addressLines.map((line, index) => (
                                                        <React.Fragment key={`${line}-${index}`}>
                                                            {line}
                                                            {index !== addressLines.length - 1 && <br />}
                                                        </React.Fragment>
                                                    ))}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Social Icons */}
                                {/* {hasSocial && (
                                    <div className="f-social">
                                        {footer.social_icons.map((item, index) => (
                                            <a
                                                href={item.url || "#"}
                                                key={`${item.icon?.url || "icon"}-${index}`}
                                                target={item.url ? "_blank" : undefined}
                                                rel={item.url ? "noopener noreferrer" : undefined}
                                            >
                                                <img
                                                    src={item.icon?.url}
                                                    alt={item.icon?.alt || "Social Icon"}
                                                />
                                            </a>
                                        ))}
                                    </div>
                                )} */}
                                {hasSocial && (
                                    <div className="f-social">
                                        {footer.social_icons.map((item, index) => {
                                            let link = "#";

                                            if (index === 0) link = "https://www.instagram.com/vancouverlookout/";
                                            if (index === 1) link = "https://www.facebook.com/Vancouverlookout";

                                            return (
                                                <a
                                                    href={link}
                                                    key={`social-${index}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <img src={item.icon?.url} alt={item.icon?.alt || "Social Icon"} />
                                                </a>
                                            );
                                        })}
                                    </div>
                                )}

                            </div>

                            {/* RIGHT SIDE */}
                            {hasMapAssets && (
                                <div className="footer-right">
                                    <div className="map-wrapper">
                                        {footer.map_url && (
                                            <a
                                                href={footer.map_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="map-btn"
                                            >
                                                <span className="map-icon">
                                                    {/* <i className="fa-solid fa-arrow-up-right-from-square"></i> */}
                                                    Get Direction on map
                                                    {/* <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M2 7.33333C2 5.46667 2 4.53333 2.36333 3.82C2.68291 3.19282 3.19282 2.68291 3.82 2.36333C4.53333 2 5.46667 2 7.33333 2H16.6667C18.5333 2 19.4667 2 20.18 2.36333C20.8072 2.68291 21.3171 3.19282 21.6367 3.82C22 4.53333 22 5.46667 22 7.33333V16.6667C22 18.5333 22 19.4667 21.6367 20.18C21.3171 20.8072 20.8072 21.3171 20.18 21.6367C19.4667 22 18.5333 22 16.6667 22H7.33333C5.46667 22 4.53333 22 3.82 21.6367C3.19282 21.3171 2.68291 20.8072 2.36333 20.18C2 19.4667 2 18.5333 2 16.6667V7.33333Z" fill="white" />
                                                        <path d="M17.4514 10.5032L18.014 11.072C18.1654 10.9222 18.2508 10.7183 18.2514 10.5054C18.252 10.2924 18.1677 10.088 18.0171 9.93748L17.4514 10.5032ZM7.20015 16.6677C7.20021 17.1095 7.55843 17.4676 8.00025 17.4676C8.44208 17.4675 8.80021 17.1093 8.80015 16.6675L8.00015 16.6676L7.20015 16.6677ZM14.4816 6.40201C14.1692 6.08959 13.6627 6.08959 13.3502 6.40201C13.0378 6.71442 13.0378 7.22096 13.3502 7.53338L13.9159 6.96769L14.4816 6.40201ZM13.3534 13.4312C13.0392 13.7419 13.0364 14.2484 13.3471 14.5626C13.6578 14.8767 14.1644 14.8795 14.4785 14.5688L13.9159 14L13.3534 13.4312ZM13.2375 10.5032L13.2375 9.7032L13.2375 9.7032L13.2375 10.5032ZM17.4514 10.5032L18.0171 9.93748L14.4816 6.40201L13.9159 6.96769L13.3502 7.53338L16.8857 11.0689L17.4514 10.5032ZM17.4514 10.5032L16.8888 9.93438L13.3534 13.4312L13.9159 14L14.4785 14.5688L18.014 11.072L17.4514 10.5032ZM17.4514 10.5032L17.4514 9.70317L13.2375 9.7032L13.2375 10.5032L13.2375 11.3032L17.4514 11.3032L17.4514 10.5032ZM13.2375 10.5032L13.2375 9.7032C12.0337 9.70321 11.0303 9.70149 10.2441 9.80645C9.44645 9.91295 8.7201 10.1459 8.18585 10.737C7.66889 11.3089 7.44818 12.091 7.33455 13.0047C7.21966 13.9287 7.19994 15.1335 7.20015 16.6677L8.00015 16.6676L8.80015 16.6675C8.79994 15.119 8.82162 14.012 8.92233 13.2022C9.0243 12.3821 9.1934 12.0084 9.37282 11.8099C9.53496 11.6305 9.81156 11.4784 10.4558 11.3924C11.1116 11.3048 11.989 11.3032 13.2375 11.3032L13.2375 10.5032Z" fill="#222222" />
                                                    </svg> */}
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <rect width="24" height="24" rx="12" fill="#093E59" />
                                                        <path d="M16.8968 10.6854L17.2484 11.0409C17.343 10.9473 17.3964 10.8198 17.3968 10.6868C17.3972 10.5537 17.3445 10.4259 17.2504 10.3318L16.8968 10.6854ZM7.8374 16.2682C7.83743 16.5443 8.06132 16.7681 8.33746 16.7681C8.61361 16.7681 8.83743 16.5442 8.8374 16.268L8.3374 16.2681L7.8374 16.2682ZM14.0485 7.12997C13.8532 6.93471 13.5367 6.93471 13.3414 7.12997C13.1461 7.32523 13.1461 7.64182 13.3414 7.83708L13.695 7.48353L14.0485 7.12997ZM13.3433 13.4968C13.147 13.6909 13.1453 14.0075 13.3395 14.2039C13.5336 14.4002 13.8502 14.4019 14.0466 14.2077L13.695 13.8522L13.3433 13.4968ZM13.0805 10.6854L13.0805 10.1854L13.0805 10.6854ZM16.8968 10.6854L17.2504 10.3318L14.0485 7.12997L13.695 7.48353L13.3414 7.83708L16.5433 11.0389L16.8968 10.6854ZM16.8968 10.6854L16.5452 10.3299L13.3433 13.4968L13.695 13.8522L14.0466 14.2077L17.2484 11.0409L16.8968 10.6854ZM16.8968 10.6854L16.8968 10.1854L13.0805 10.1854L13.0805 10.6854L13.0805 11.1854L16.8968 11.1854L16.8968 10.6854ZM13.0805 10.6854L13.0805 10.1854C11.9841 10.1854 11.093 10.1843 10.3993 10.2769C9.69846 10.3705 9.10375 10.5702 8.67213 11.0477C8.25132 11.5133 8.05867 12.1642 7.95741 12.9786C7.85534 13.7993 7.83721 14.8768 7.8374 16.2682L8.3374 16.2681L8.8374 16.268C8.83721 14.8677 8.85657 13.8515 8.94976 13.102C9.04375 12.3462 9.20413 11.9504 9.41399 11.7183C9.61304 11.498 9.92665 11.3489 10.5316 11.2682C11.1438 11.1864 11.9561 11.1854 13.0805 11.1854L13.0805 10.6854Z" fill="white" />
                                                    </svg>

                                                </span>
                                            </a>
                                        )}

                                        {(footer.map_image?.url || footer.map_image_mobile?.url) && (
                                            <picture>
                                                {footer.map_image_mobile?.url && (
                                                    <source media="(max-width: 767px)" srcSet={footer.map_image_mobile.url} />
                                                )}
                                                {footer.map_image?.url && (
                                                    <img
                                                        src={footer.map_image.url}
                                                        alt={footer.map_image.alt || "Footer Map"}
                                                        className="footer-map"
                                                    />
                                                )}
                                            </picture>
                                        )}
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* Bottom Section */}
                        {hasFooterBottom && (
                            <div className="footer-bottom">
                                {footer.privacy_policy_url && footer.privacy_policy_text && (
                                    <a href={footer.privacy_policy_url} className="f-legal">
                                        {footer.privacy_policy_text}
                                    </a>
                                )}
                                {footer.copyright && (
                                    <span className="f-copy">
                                        {footer.copyright}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;


















// import React, { useEffect, useState } from "react";
// import "./Footer.css";
// import '../../assets/css/Responsive/Home_Responsive.css'
// import { fetchGlobalSettings } from "../../api/globalsetting";

// function Footer() {
//     const [footer, setFooter] = useState(null);

//     useEffect(() => {
//         fetchGlobalSettings()
//             .then((res) => setFooter(res.footer))
//             .catch((err) => console.error("FOOTER API ERROR:", err));
//     }, []);

//     if (!footer) return null;

//     return (
//         <footer className="footer">
//             <div className="canvas">
//                 <div className="footer-card">
//                     <div className="footer-inner">
//                         <div className="footer-wrapper">

//                             {/* LEFT SIDE */}
//                             <div className="footer-left">

//                                 {/* Logo */}
//                                 <div className="f-brand">
//                                     <img
//                                         src={footer.logo?.url}
//                                         alt={footer.logo?.alt || "Footer Logo"}
//                                     />
//                                 </div>

//                                 {/* Contact Blocks */}
//                                 <div className="main-block">

//                                     <div className="f-block">
//                                         <span className="f-label">EMAIL</span>
//                                         <a
//                                             className="f-link"
//                                             href={`mailto:${footer.email}`}
//                                         >
//                                             {footer.email}
//                                         </a>
//                                     </div>

//                                     <div className="f-block">
//                                         <span className="f-label">SUPPORT</span>
//                                         <a
//                                             className="f-link"
//                                             href={`mailto:${footer.support_email}`}
//                                         >
//                                             {footer.support_email}
//                                         </a>
//                                     </div>

//                                     <div className="f-block">
//                                         <span className="f-label">ADDRESS</span>
//                                         <p className="f-text">
//                                             {footer.address?.split("\r\n").map((line, i) => (
//                                                 <React.Fragment key={i}>
//                                                     {line}
//                                                     <br />
//                                                 </React.Fragment>
//                                             ))}
//                                         </p>
//                                     </div>
//                                 </div>

//                                 {/* Social Icons */}
//                                 <div className="f-social">
//                                     {footer.social_icons?.map((item, index) => (
//                                         <a href={item.url || "#"} key={index}>
//                                             <img
//                                                 src={item.icon?.url}
//                                                 alt="Social Icon"
//                                             />
//                                         </a>
//                                     ))}
//                                 </div>
//                             </div>

//                             {/* RIGHT SIDE */}
//                             <div className="footer-right">
//                                 <div className="map-wrapper">

//                                     {/* Map Button */}
//                                     <a
//                                         href={footer.map_url}
//                                         target="_blank"
//                                         rel="noopener noreferrer"
//                                         className="map-btn"
//                                     >
//                                         <span className="map-icon">
//                                             <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
//                                                 <path d="M2 7.33333C2 5.46667 2 4.53333 2.36333 3.82C2.68291 3.19282 3.19282 2.68291 3.82 2.36333C4.53333 2 5.46667 2 7.33333 2H16.6667C18.5333 2 19.4667 2 20.18 2.36333C20.8072 2.68291 21.3171 3.19282 21.6367 3.82C22 4.53333 22 5.46667 22 7.33333V16.6667C22 18.5333 22 19.4667 21.6367 20.18C21.3171 20.8072 20.8072 21.3171 20.18 21.6367C19.4667 22 18.5333 22 16.6667 22H7.33333C5.46667 22 4.53333 22 3.82 21.6367C3.19282 21.3171 2.68291 20.8072 2.36333 20.18C2 19.4667 2 18.5333 2 16.6667V7.33333Z" fill="white" />
//                                                 <path d="M17.4514 10.5032L18.014 11.072C18.1654 10.9222 18.2508 10.7183 18.2514 10.5054C18.252 10.2924 18.1677 10.088 18.0171 9.93748L17.4514 10.5032ZM7.20015 16.6677C7.20021 17.1095 7.55843 17.4676 8.00025 17.4676C8.44208 17.4675 8.80021 17.1093 8.80015 16.6675L8.00015 16.6676L7.20015 16.6677ZM14.4816 6.40201C14.1692 6.08959 13.6627 6.08959 13.3502 6.40201C13.0378 6.71442 13.0378 7.22096 13.3502 7.53338L13.9159 6.96769L14.4816 6.40201ZM13.3534 13.4312C13.0392 13.7419 13.0364 14.2484 13.3471 14.5626C13.6578 14.8767 14.1644 14.8795 14.4785 14.5688L13.9159 14L13.3534 13.4312ZM13.2375 10.5032L13.2375 9.7032L13.2375 9.7032L13.2375 10.5032ZM17.4514 10.5032L18.0171 9.93748L14.4816 6.40201L13.9159 6.96769L13.3502 7.53338L16.8857 11.0689L17.4514 10.5032ZM17.4514 10.5032L16.8888 9.93438L13.3534 13.4312L13.9159 14L14.4785 14.5688L18.014 11.072L17.4514 10.5032ZM17.4514 10.5032L17.4514 9.70317L13.2375 9.7032L13.2375 10.5032L13.2375 11.3032L17.4514 11.3032L17.4514 10.5032ZM13.2375 10.5032L13.2375 9.7032C12.0337 9.70321 11.0303 9.70149 10.2441 9.80645C9.44645 9.91295 8.7201 10.1459 8.18585 10.737C7.66889 11.3089 7.44818 12.091 7.33455 13.0047C7.21966 13.9287 7.19994 15.1335 7.20015 16.6677L8.00015 16.6676L8.80015 16.6675C8.79994 15.119 8.82162 14.012 8.92233 13.2022C9.0243 12.3821 9.1934 12.0084 9.37282 11.8099C9.53496 11.6305 9.81156 11.4784 10.4558 11.3924C11.1116 11.3048 11.989 11.3032 13.2375 11.3032L13.2375 10.5032Z" fill="#222222" />
//                                             </svg>
//                                         </span>
//                                         Get Direction on Map
//                                     </a>

//                                     {/* Map Image */}
//                                     <picture>
//                                         <source
//                                             media="(max-width: 767px)"
//                                             srcSet={footer.map_image_mobile?.url}
//                                         />
//                                         <img
//                                             src={footer.map_image?.url}
//                                             alt="Footer Map"
//                                             className="footer-map"
//                                         />
//                                     </picture>

//                                 </div>
//                             </div>

//                         </div>

//                         {/* Bottom Section */}
//                         <div className="footer-bottom">
//                             <a href={footer.privacy_policy_url} className="f-legal">
//                                 {footer.privacy_policy_text}
//                             </a>

//                             <span className="f-copy">{footer.copyright}</span>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </footer>
//     );
// }

// export default Footer;
