import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchGlobalSettings } from '../api/globalsetting';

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

// Helper function to get or create meta tag
const getOrCreateMetaTag = (attribute, value, content) => {
    let meta = document.querySelector(`meta[${attribute}="${value}"]`);
    if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, value);
        document.head.appendChild(meta);
    }
    if (content) {
        meta.setAttribute('content', content);
    }
    return meta;
};

// Helper function to remove meta tags by attribute
const removeMetaTags = (attribute, value) => {
    const tags = document.querySelectorAll(`meta[${attribute}="${value}"]`);
    tags.forEach(tag => tag.remove());
};

function DocumentHead() {
    const location = useLocation();

    // Run immediately on mount, not waiting for location changes
    useEffect(() => {
        let isMounted = true;

        // Update immediately from API
        const updateHead = async () => {
            try {
                const apiData = await fetchGlobalSettings();
                if (!isMounted) return;

                console.log("DocumentHead API Response:", apiData);

                // Get current URL
                const currentUrl = window.location.origin + location.pathname;

                // Update document title - check multiple possible field names
                const siteTitle = sanitizeString(
                    apiData?.site_title || 
                    apiData?.title || 
                    apiData?.site_name ||
                    apiData?.name ||
                    ""
                );
                if (siteTitle) {
                    document.title = siteTitle;
                    console.log("Updated title to:", siteTitle);
                } else {
                    console.warn("No site title found in API response");
                }

                // Update meta description (tagline) - check multiple possible field names
                const tagline = sanitizeString(
                    apiData?.tagline || 
                    apiData?.description || 
                    apiData?.site_description ||
                    apiData?.meta_description ||
                    ""
                );
                if (tagline) {
                    getOrCreateMetaTag('name', 'description', tagline);
                    console.log("Updated description to:", tagline);
                } else {
                    console.warn("No tagline/description found in API response");
                }

                // Update favicon - check multiple possible field names and nested structures
                const favicon = sanitizeImage(
                    apiData?.favicon || 
                    apiData?.site_favicon ||
                    apiData?.site_icon ||
                    apiData?.icon ||
                    apiData?.site_settings?.favicon ||
                    apiData?.general?.favicon ||
                    null
                );
                if (favicon?.url) {
                    // Remove existing favicon links
                    const existingFavicons = document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]');
                    existingFavicons.forEach(link => link.remove());

                    // Add new favicon
                    const link = document.createElement('link');
                    link.rel = 'icon';
                    // Try to detect image type
                    const faviconUrl = favicon.url.toLowerCase();
                    if (faviconUrl.includes('.png')) {
                        link.type = 'image/png';
                    } else if (faviconUrl.includes('.svg')) {
                        link.type = 'image/svg+xml';
                    } else {
                        link.type = 'image/x-icon';
                    }
                    link.href = favicon.url;
                    document.head.appendChild(link);
                    console.log("Updated favicon to:", favicon.url);

                    // Also update apple-touch-icon if available
                    let appleTouchIcon = document.querySelector('link[rel="apple-touch-icon"]');
                    if (!appleTouchIcon) {
                        appleTouchIcon = document.createElement('link');
                        appleTouchIcon.setAttribute('rel', 'apple-touch-icon');
                        document.head.appendChild(appleTouchIcon);
                    }
                    appleTouchIcon.setAttribute('href', favicon.url);
                } else {
                    console.warn("No favicon found in API response");
                }

                // Get social media image (og_image, social_image, or fallback to favicon)
                const ogImage = sanitizeImage(
                    apiData?.og_image || 
                    apiData?.social_image || 
                    apiData?.share_image ||
                    apiData?.og_image_url ||
                    apiData?.site_settings?.og_image ||
                    apiData?.general?.og_image ||
                    (favicon?.url ? { url: favicon.url } : null)
                );

                // Open Graph Meta Tags
                if (siteTitle) {
                    getOrCreateMetaTag('property', 'og:title', siteTitle);
                }
                if (tagline) {
                    getOrCreateMetaTag('property', 'og:description', tagline);
                }
                if (ogImage?.url) {
                    getOrCreateMetaTag('property', 'og:image', ogImage.url);
                    if (ogImage.alt) {
                        getOrCreateMetaTag('property', 'og:image:alt', ogImage.alt);
                    }
                }
                getOrCreateMetaTag('property', 'og:url', currentUrl);
                getOrCreateMetaTag('property', 'og:type', 'website');
                if (siteTitle) {
                    getOrCreateMetaTag('property', 'og:site_name', siteTitle);
                }

                // Twitter Card Meta Tags
                getOrCreateMetaTag('name', 'twitter:card', 'summary_large_image');
                if (siteTitle) {
                    getOrCreateMetaTag('name', 'twitter:title', siteTitle);
                }
                if (tagline) {
                    getOrCreateMetaTag('name', 'twitter:description', tagline);
                }
                if (ogImage?.url) {
                    getOrCreateMetaTag('name', 'twitter:image', ogImage.url);
                    if (ogImage.alt) {
                        getOrCreateMetaTag('name', 'twitter:image:alt', ogImage.alt);
                    }
                }

                // Additional meta tags
                getOrCreateMetaTag('name', 'viewport', 'width=device-width, initial-scale=1');
            } catch (err) {
                console.error("DOCUMENT HEAD API ERROR:", err);
                console.error("Error details:", err.message, err.stack);
            }
        };

        updateHead();

        return () => {
            isMounted = false;
        };
    }, []); // Run once on mount

    // Update URL when location changes
    useEffect(() => {
        const currentUrl = window.location.origin + location.pathname;
        getOrCreateMetaTag('property', 'og:url', currentUrl);
    }, [location.pathname]);

    return null; // This component doesn't render anything
}

export default DocumentHead;

