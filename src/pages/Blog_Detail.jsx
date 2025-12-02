import React, { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import '../assets/css/pages/BlogDetail.css'
import '../assets/css/Responsive/BlogDetail_Responsive.css'

import addressIcon from '../assets/images/BlogDetail/Address.svg'
import internetIcon from '../assets/images/BlogDetail/internet.svg'
import rightupIcon from '../assets/images/Home/Arrow Right Up.svg'
import sidearrowupIcon from '../assets/images/BlogDetail/Arrow Right Up.svg'
import { fetchBlogBySlug } from '../api/blog'


// Helper functions
const sanitizeString = (value) => (typeof value === "string" ? value.trim() : "");
const sanitizeImage = (image) => {
    if (!image) return null;
    const url = sanitizeString(image?.url || "");
    if (!url) return null;
    return { url, alt: sanitizeString(image?.alt || "") };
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

export default function Blog_Detail() {
    const { slug } = useParams();
    const navigate = useNavigate();
    
    const [blogData, setBlogData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // const containerRef = useRef(null);
    // const [isCloned, setIsCloned] = useState(false);
    // const intervalRef = useRef(null);

    // const enableMobileCarousel = () => {
    //     const c = containerRef.current;
    //     if (!c || isCloned) return;

    //     // Duplicate items
    //     c.innerHTML += c.innerHTML;
    //     setIsCloned(true);

    //     let speed = 1;

    //     intervalRef.current = setInterval(() => {
    //         c.scrollLeft += speed;
    //         if (c.scrollLeft >= c.scrollWidth / 2) {
    //             c.scrollLeft = 0;
    //         }
    //     }, 20);
    // };

    // const disableMobileCarousel = () => {
    //     const c = containerRef.current;
    //     if (!c) return;

    //     clearInterval(intervalRef.current);

    //     if (isCloned) {
    //         const cards = [...c.children];
    //         const half = cards.length / 2;

    //         c.innerHTML = ""; // Clear
    //         for (let i = 0; i < half; i++) {
    //             c.appendChild(cards[i]);
    //         }

    //         setIsCloned(false);
    //     }

    //     c.scrollLeft = 0;
    // };

    // const checkMode = () => {
    //     if (window.innerWidth <= 1024) {
    //         enableMobileCarousel();
    //     } else {
    //         disableMobileCarousel();
    //     }
    // };

    // useEffect(() => {
    //     checkMode();
    //     window.addEventListener("resize", checkMode);

    //     return () => {
    //         clearInterval(intervalRef.current);
    //         window.removeEventListener("resize", checkMode);
    //     };
    // }, []);
    const containerRef = useRef(null);
    const sectionRef = useRef(null);

    const [isCloned, setIsCloned] = useState(false);
    const [isRunning, setIsRunning] = useState(false);

    const intervalRef = useRef(null);

    // AOS (Animate On Scroll) hook
    useEffect(() => {
        if (!blogData) return;

        let observer = null;
        const observedElements = [];

        const timer = setTimeout(() => {
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -80px 0px'
            };

            observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    requestAnimationFrame(() => {
                        if (entry.isIntersecting) {
                            if (!entry.target.classList.contains('aos-animate')) {
                                entry.target.classList.add('aos-animate');
                            }
                        }
                    });
                });
            }, observerOptions);

            const sectionsToObserve = document.querySelectorAll('.blog-cont, .blog-cont-1, .side-card, .aos-fade-up');
            sectionsToObserve.forEach((element) => {
                if (!element.classList.contains('aos-animate')) {
                    observer.observe(element);
                    observedElements.push(element);
                }
            });
        }, 50);

        return () => {
            clearTimeout(timer);
            if (observer) {
                observedElements.forEach((element) => {
                    if (element) observer.unobserve(element);
                });
            }
        };
    }, [blogData]);

    // Fetch blog data
    useEffect(() => {
        if (!slug) {
            setError("Invalid blog slug");
            setLoading(false);
            return;
        }

        const fetchBlog = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await fetchBlogBySlug(slug);
                setBlogData(data);
            } catch (err) {
                console.error("BLOG DETAIL FETCH ERROR:", err);
                setError("Failed to load blog post.");
            } finally {
                setLoading(false);
            }
        };

        fetchBlog();
    }, [slug]);

    // Set page title dynamically based on blog post
    useEffect(() => {
        if (blogData && blogData.title) {
            const blogTitle = sanitizeString(blogData.title);
            document.title = `${blogTitle} | Vancouver Lookout`;
        } else {
            document.title = "Blog | Vancouver Lookout";
        }
    }, [blogData]);

    const enableMobileCarousel = () => {
        const c = containerRef.current;
        if (!c || isCloned || isRunning) return;

        // Duplicate items
        c.innerHTML += c.innerHTML;
        setIsCloned(true);

        let speed = 1;

        intervalRef.current = setInterval(() => {
            c.scrollLeft += speed;
            if (c.scrollLeft >= c.scrollWidth / 2) {
                c.scrollLeft = 0;
            }
        }, 20);

        setIsRunning(true);
    };

    const disableMobileCarousel = () => {
        const c = containerRef.current;
        if (!c) return;

        clearInterval(intervalRef.current);
        setIsRunning(false);

        if (isCloned) {
            const cards = [...c.children];
            const half = cards.length / 2;

            c.innerHTML = ""; // Clear
            for (let i = 0; i < half; i++) {
                c.appendChild(cards[i]);
            }

            setIsCloned(false);
        }

        c.scrollLeft = 0;
    };

    const checkMode = () => {
        if (window.innerWidth <= 1024) {
            // handled by observer now
        } else {
            disableMobileCarousel();
        }
    };

    useEffect(() => {
        checkMode();
        window.addEventListener("resize", checkMode);

        // 🔥 Start/Stop based on visibility
        const section = sectionRef.current;
        if (section) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            // Visible → start only on mobile width
                            if (window.innerWidth <= 1024) {
                                enableMobileCarousel();
                            }
                        } else {
                            // Out of view → stop
                            disableMobileCarousel();
                        }
                    });
                },
                { threshold: 0.35 } // 35% visible to trigger
            );

            observer.observe(section);

            return () => {
                observer.disconnect();
                clearInterval(intervalRef.current);
            };
        }
    }, []);

    // Loading state
    if (loading) {
        return <div className="page-loading">Loading blog post...</div>;
    }

    // Error state
    if (error || !blogData) {
        return <div className="page-error">{error || "Blog post not found."}</div>;
    }

    // Sanitize data from API response
    const heroImage = sanitizeImage(blogData.featured_image);
    
    // Handle categories - can be array of strings or array of objects with name property
    const categories = Array.isArray(blogData.categories) 
        ? blogData.categories.map(cat => {
            if (typeof cat === "string") return sanitizeString(cat);
            if (cat && typeof cat === "object" && cat.name) return sanitizeString(cat.name);
            return "";
        }).filter(Boolean)
        : [];
    const categoriesText = categories.join(", ");
    
    const title = sanitizeString(blogData.title);
    const content = sanitizeString(blogData.content || "");
    const excerpt = sanitizeString(blogData.excerpt || "");
    
    // Handle related posts - ensure proper structure
    const relatedPosts = Array.isArray(blogData.related_posts) 
        ? blogData.related_posts.filter(post => post && (post.title || post.slug))
        : [];
    
    // Handle recent blogs if available
    const recentBlogs = Array.isArray(blogData.recent_blogs?.posts) 
        ? blogData.recent_blogs.posts.filter(post => post && (post.title || post.slug))
        : [];

    // Parse intro content (content before first h2 with sub-title class)
    const introMatch = content.match(/^([\s\S]*?)(?=<h2[^>]*class=["']sub-title["'][^>]*>|$)/);
    let introContent = introMatch ? introMatch[1].trim() : "";
    
    // If no intro content found but excerpt exists, use excerpt as fallback
    if (!introContent && excerpt) {
        introContent = excerpt;
    }

    // Parse blog blocks from content (each h2 section)
    const parseBlogBlocks = (html) => {
        if (!html) return [];
        const blocks = [];
        
        // Match h2 with sub-title class and everything until next h2 or end
        // Updated regex to handle both single and double quotes
        const h2Regex = /<h2[^>]*class=["']sub-title["'][^>]*>(.*?)<\/h2>([\s\S]*?)(?=<h2[^>]*class=["']sub-title["'][^>]*>|$)/g;
        let match;
        
        while ((match = h2Regex.exec(html)) !== null) {
            const blockTitle = match[1].trim();
            let blockContent = match[2].trim();
            
            // Extract image (look for img tags, but exclude icons)
            const imgMatches = blockContent.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi);
            let imageUrl = null;
            if (imgMatches) {
                // Find the main content image (not icons)
                for (const imgTag of imgMatches) {
                    const srcMatch = imgTag.match(/src=["']([^"']+)["']/i);
                    if (srcMatch) {
                        const src = srcMatch[1];
                        // Skip icon images (Address.svg, internet.svg, arrow icons)
                        if (!src.includes('Address.svg') && 
                            !src.includes('internet.svg') && 
                            !src.includes('Arrow') &&
                            !src.includes('arrow')) {
                            imageUrl = src;
                            break;
                        }
                    }
                }
            }
            
            // Extract address and website from info-row
            const infoRowMatch = blockContent.match(/<div[^>]*class=["']info-row["'][^>]*>([\s\S]*?)<\/div>/i);
            let address = "";
            let website = "";
            if (infoRowMatch) {
                const infoText = infoRowMatch[1];
                // Extract text nodes - address is usually before the second img, website is after
                const textParts = infoText.split(/<img[^>]*>/i).map(t => t.replace(/<[^>]+>/g, "").trim()).filter(Boolean);
                if (textParts.length > 0) address = textParts[0].trim();
                if (textParts.length > 1) website = textParts[1].trim();
            }
            
            // Extract description paragraphs (keep HTML)
            const descMatches = blockContent.match(/<p[^>]*class=["']desc["'][^>]*>([\s\S]*?)<\/p>/gi);
            const descriptions = descMatches 
                ? descMatches.map(p => {
                    // Extract inner HTML
                    const innerMatch = p.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
                    return innerMatch ? innerMatch[1].trim() : "";
                }).filter(Boolean)
                : [];
            
            // Extract button (look for <a> with href)
            let buttonUrl = "";
            let buttonText = "";
            const buttonLinkMatch = blockContent.match(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
            if (buttonLinkMatch) {
                buttonUrl = buttonLinkMatch[1].trim();
                buttonText = buttonLinkMatch[2].replace(/<[^>]+>/g, "").trim();
            }
            
            // Only add block if it has meaningful content
            if (blockTitle || imageUrl || descriptions.length || (buttonText && buttonUrl) || address || website) {
                blocks.push({
                    title: blockTitle,
                    image: imageUrl,
                    address,
                    website,
                    descriptions,
                    buttonText,
                    buttonUrl,
                });
            }
        }
        return blocks;
    };

    const blogBlocks = parseBlogBlocks(content);

    return (
        <div>
            {heroImage && (
                <div className="canvas" id="blog-detail-canvas">
                    <section className="blog_detail_hero">
                        <div className="blog_detail_hero_image">
                            <img
                                src={heroImage.url}
                                alt={heroImage.alt || title || "Blog Detail Hero Image"}
                            />
                        </div>
                    </section>
                </div>
            )}
            {/* section 2 */}
            <section className="page-container">
                <div className="canvas">
                    <div className="page-container-inner">

                        {/* LEFT BLOG CONTENT */}
                        <div className="blog-content">

                            {/* INTRO CONTENT */}
                            {(categoriesText || title || introContent) && (
                                <div className="blog-cont-1 aos-fade-up">
                                    {categoriesText && <p className="category">{categoriesText}</p>}
                                    {title && <h1 className="title" dangerouslySetInnerHTML={{ __html: title }} />}

                                    {introContent && (
                                        <div className="description" id="first-desc" dangerouslySetInnerHTML={{ __html: introContent }} />
                                    )}
                                </div>
                            )}

                            {/* BLOG BLOCKS */}
                            {blogBlocks.map((block, index) => {
                                const blockImage = block.image ? sanitizeImage({ url: block.image }) : null;
                                const blockTitle = sanitizeString(block.title);
                                const blockAddress = sanitizeString(block.address);
                                const blockWebsite = sanitizeString(block.website);
                                const blockButtonText = sanitizeString(block.buttonText);
                                const blockButtonUrl = sanitizeString(block.buttonUrl);
                                
                                if (!blockTitle && !blockImage && block.descriptions.length === 0) return null;

                                return (
                                    <div key={`blog-block-${index}`} className="blog-cont aos-fade-up">
                                        {blockImage && (
                                            <div className="blog-det-img">
                                                <img
                                                    src={blockImage.url}
                                                    className="blog-image"
                                                    alt={blockImage.alt || blockTitle || ""}
                                                />
                                            </div>
                                        )}

                                        <div className="sub-blog-content">
                                            {blockTitle && (
                                                <h2 className="sub-title" dangerouslySetInnerHTML={{ __html: blockTitle }} />
                                            )}

                                            {(blockAddress || blockWebsite) && (
                                                <div className="info-row">
                                                    {blockAddress && (
                                                        <div className="row-1">
                                                            <img src={addressIcon} alt="" />
                                                            <span>{blockAddress}</span>
                                                        </div>
                                                    )}
                                                    {blockWebsite && (
                                                        <div className="row-2">
                                                            <img src={internetIcon} alt="" />
                                                            <span>{blockWebsite}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {block.descriptions.map((desc, descIndex) => (
                                                <p 
                                                    key={`desc-${index}-${descIndex}`} 
                                                    className="desc"
                                                    id={descIndex === block.descriptions.length - 1 ? "sec-desc" : undefined}
                                                    dangerouslySetInnerHTML={{ __html: desc }}
                                                />
                                            ))}

                                            {blockButtonText && blockButtonUrl && (() => {
                                                const isInternal = isInternalUrl(blockButtonUrl);
                                                return isInternal ? (
                                                    <Link to={blockButtonUrl} className="btn">
                                                        {blockButtonText}
                                                        <img src={rightupIcon} alt="" />
                                                    </Link>
                                                ) : (
                                                    <a href={blockButtonUrl} className="btn" target="_blank" rel="noopener noreferrer">
                                                        {blockButtonText}
                                                        <img src={rightupIcon} alt="" />
                                                    </a>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                        {/* RIGHT SIDEBAR */}
                        {relatedPosts.length > 0 && (
                            <aside className="sidebar aos-fade-up" ref={sectionRef}>
                                <h3 className="sidebar-title">Related Blog</h3>

                                <div className="sidebar-carousel" ref={containerRef}>
                                    {relatedPosts.map((post, index) => {
                                        const postImage = sanitizeImage(post.featured_image);
                                        const postTitle = sanitizeString(post.title);
                                        const postSlug = sanitizeString(post.slug || post.slug_name || "");
                                        
                                        // Skip if no title or slug
                                        if (!postTitle || !postSlug) return null;

                                        return (
                                            <div key={`related-${post.id || post.slug || index}`} className="side-card aos-fade-up">
                                                {postImage && (
                                                    <div className="blog-img-wrapper">
                                                        <img
                                                            src={postImage.url}
                                                            alt={postImage.alt || postTitle || ""}
                                                            className="blog-img"
                                                        />
                                                    </div>
                                                )}
                                                {postTitle && (
                                                    <p className="side-title" dangerouslySetInnerHTML={{ __html: postTitle }} />
                                                )}
                                                <Link to={`/blog/${postSlug}`} className="read-more">
                                                    READ MORE <img src={sidearrowupIcon} alt="" />
                                                </Link>
                                            </div>
                                        );
                                    })}
                                </div>
                            </aside>
                        )}

                    </div>

                    {/* PAGINATION */}
                    <div className="pagination" id="page-wrapper">
                        <svg width="23" height="23" viewBox="0 0 23 23" fill="none">
                            <path
                                d="M9.30223 7.44141L5.5813 11.1623M5.5813 11.1623L9.30223 14.8833M5.5813 11.1623L16.7441 11.1623"
                                stroke="#777E91"
                                strokeWidth="1.39535"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>

                        <a className="active">1</a>
                        <a>2</a>
                        <a>3</a>
                        <a>4</a>
                        <a>5</a>

                        <svg width="23" height="23" viewBox="0 0 23 23" fill="none">
                            <path
                                d="M13.0235 14.8842L16.7444 11.1632M16.7444 11.1632L13.0235 7.44232M16.7444 11.1632L5.58159 11.1632"
                                stroke="black"
                                strokeWidth="1.39535"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                </div>
            </section>
        </div>
    )
}







// import React, { useEffect, useRef, useState } from "react";
// import { useParams, Link } from "react-router-dom";

// import "../assets/css/pages/BlogDetail.css";
// import "../assets/css/Responsive/BlogDetail_Responsive.css";

// import addressIcon from "../assets/images/BlogDetail/Address.svg";
// import internetIcon from "../assets/images/BlogDetail/internet.svg";
// import arrowUpIcon from "../assets/images/Home/Arrow Right Up.svg";
// import sideArrowUpIcon from "../assets/images/BlogDetail/Arrow Right Up.svg";

// import { fetchBlogBySlug } from "../api/blog";

// // Helpers
// const clean = (v) => (typeof v === "string" ? v.trim() : "");
// const cleanImage = (img) => (!img?.url ? null : { url: clean(img.url), alt: clean(img.alt || "") });

// const isInternal = (url) => {
//   if (!url) return false;
//   if (url.startsWith("/")) return true;
//   if (url.startsWith("mailto:") || url.startsWith("tel:")) return false;
//   try {
//     return new URL(url, window.location.origin).origin === window.location.origin;
//   } catch {
//     return false;
//   }
// };

// export default function BlogDetail() {
//   const { slug } = useParams();

//   const [blog, setBlog] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const sidebarRef = useRef(null);
//   const carouselRef = useRef(null);
//   const intervalRef = useRef(null);
//   const [cloned, setCloned] = useState(false);

//   /** ================================
//    * FETCH BLOG
//    * ================================ */
//   useEffect(() => {
//     (async () => {
//       try {
//         const data = await fetchBlogBySlug(slug);
//         setBlog(data);
//       } catch (e) {
//         console.error("BLOG FETCH ERROR:", e);
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, [slug]);

//   /** ================================
//    * SIDEBAR CAROUSEL (Mobile)
//    * ================================ */
//   const startCarousel = () => {
//     const c = carouselRef.current;
//     if (!c || cloned) return;

//     c.innerHTML += c.innerHTML;
//     setCloned(true);

//     intervalRef.current = setInterval(() => {
//       c.scrollLeft += 1;
//       if (c.scrollLeft >= c.scrollWidth / 2) c.scrollLeft = 0;
//     }, 18);
//   };

//   const stopCarousel = () => {
//     const c = carouselRef.current;
//     if (!c) return;

//     clearInterval(intervalRef.current);

//     if (cloned) {
//       const list = [...c.children];
//       const half = list.length / 2;
//       c.innerHTML = "";
//       for (let i = 0; i < half; i++) c.appendChild(list[i]);
//       setCloned(false);
//     }

//     c.scrollLeft = 0;
//   };

//   useEffect(() => {
//     const section = sidebarRef.current;
//     if (!section) return;

//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((e) => {
//           if (e.isIntersecting && window.innerWidth <= 1024) startCarousel();
//           else stopCarousel();
//         });
//       },
//       { threshold: 0.3 }
//     );

//     observer.observe(section);
//     return () => {
//       observer.disconnect();
//       stopCarousel();
//     };
//   }, []);

//   /** ================================
//    * PARSE CONTENT BLOCKS
//    * ================================ */
//   const parseBlocks = (html) => {
//     if (!html) return [];

//     const parser = new DOMParser();
//     const doc = parser.parseFromString(html, "text/html");

//     const nodes = [...doc.body.childNodes];
//     const blocks = [];
//     let current = null;

//     const isIcon = (src) =>
//       src.includes("Address.svg") ||
//       src.includes("internet.svg") ||
//       src.includes("icon") ||
//       src.includes("icons");

//     for (const node of nodes) {
//       // Start of a block
//       if (node.nodeName === "H2" && node.classList?.contains("sub-title")) {
//         if (current) blocks.push(current);

//         current = {
//           title: clean(node.innerHTML),
//           address: "",
//           website: "",
//           descriptions: [],
//           buttonText: "",
//           buttonUrl: "",
//           image: null,
//         };
//       }

//       if (!current) continue;

//       // Address + website
//       if (node.nodeName === "DIV" && node.classList?.contains("info-row")) {
//         const t = node.textContent.trim();
//         const parts = t.split(/\s{2,}|\s(?=www\.)/);
//         current.address = clean(parts[0]);
//         current.website = clean(parts[1]);
//       }

//       // Descriptions
//       if (node.nodeName === "P" && node.classList?.contains("desc")) {
//         current.descriptions.push(node.innerHTML.trim());
//       }

//       // Buttons & images
//       if (node.nodeName === "P") {
//         const img = node.querySelector("img");
//         if (img && !isIcon(img.src) && !current.image) {
//           current.image = img.src;
//         }

//         const a = node.querySelector("a");
//         if (a) {
//           current.buttonText = clean(a.textContent);
//           current.buttonUrl = clean(a.getAttribute("href"));
//         }
//       }
//     }

//     if (current) blocks.push(current);
//     return blocks;
//   };

//   if (loading) return <div className="page-loading">Loading...</div>;
//   if (!blog) return <div className="page-error">Blog not found.</div>;

//   const hero = cleanImage(blog.featured_image);
//   const title = clean(blog.title);
//   const categories = blog.categories?.map((c) => clean(c.name)) || [];
//   const excerptHTML = blog.excerpt;
//   const blocks = parseBlocks(blog.content);
//   const related = blog.related_posts || [];

//   return (
//     <div>
//       {/* ============================ HERO ============================ */}
//       {hero && (
//         <div className="canvas" id="blog-detail-canvas">
//           <section className="blog_detail_hero">
//             <div className="blog_detail_hero_image">
//               <img src={hero.url} alt={hero.alt || title} />
//             </div>
//           </section>
//         </div>
//       )}

//       {/* ============================ PAGE CONTENT ============================ */}
//       <section className="page-container">
//         <div className="canvas">
//           <div className="page-container-inner">
//             {/* ---------------- LEFT SIDE ---------------- */}
//             <div className="blog-content">
//               {/* INTRO CONTENT */}
//               <div className="blog-cont-1">
//                 {categories.length > 0 && (
//                   <p className="category">{categories.join(", ")}</p>
//                 )}

//                 <h1 className="title" dangerouslySetInnerHTML={{ __html: title }} />

//                 <div
//                   className="description"
//                   dangerouslySetInnerHTML={{ __html: excerptHTML }}
//                 />
//               </div>

//               {/* ---------------- BLOCKS ---------------- */}
//               {blocks.map((b, i) => (
//                 <div className="blog-cont" key={i}>
//                   {b.image && (
//                     <div className="blog-det-img">
//                       <img src={b.image} className="blog-image" alt="" />
//                     </div>
//                   )}

//                   <div className="sub-blog-content">
//                     <h2
//                       className="sub-title"
//                       dangerouslySetInnerHTML={{ __html: b.title }}
//                     />

//                     {(b.address || b.website) && (
//                       <div className="info-row">
//                         {b.address && (
//                           <div className="row-1">
//                             <img src={addressIcon} alt="" />
//                             <span>{b.address}</span>
//                           </div>
//                         )}
//                         {b.website && (
//                           <div className="row-2">
//                             <img src={internetIcon} alt="" />
//                             <span>{b.website}</span>
//                           </div>
//                         )}
//                       </div>
//                     )}

//                     {b.descriptions.map((d, idx) => (
//                       <p
//                         key={idx}
//                         className="desc"
//                         id={idx === b.descriptions.length - 1 ? "sec-desc" : ""}
//                         dangerouslySetInnerHTML={{ __html: d }}
//                       />
//                     ))}

//                     {b.buttonText && b.buttonUrl && (
//                       isInternal(b.buttonUrl) ? (
//                         <Link to={b.buttonUrl} className="btn">
//                           {b.buttonText}
//                           <img src={arrowUpIcon} alt="" />
//                         </Link>
//                       ) : (
//                         <a
//                           href={b.buttonUrl}
//                           className="btn"
//                           target="_blank"
//                           rel="noopener noreferrer"
//                         >
//                           {b.buttonText}
//                           <img src={arrowUpIcon} alt="" />
//                         </a>
//                       )
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>

//             {/* ---------------- SIDEBAR ---------------- */}
//             {related.length > 0 && (
//               <aside className="sidebar" ref={sidebarRef}>
//                 <h3 className="sidebar-title">Related Blog</h3>

//                 <div className="sidebar-carousel" ref={carouselRef}>
//                   {related.map((r, i) => {
//                     const img = cleanImage(r.featured_image);
//                     return (
//                       <div className="side-card" key={i}>
//                         {img && (
//                           <img src={img.url} alt={img.alt || r.title} className="blog-img" />
//                         )}
//                         <p
//                           className="side-title"
//                           dangerouslySetInnerHTML={{ __html: r.title }}
//                         />
//                         <Link to={`/blog/${r.slug}`} className="read-more">
//                           READ MORE <img src={sideArrowUpIcon} alt="" />
//                         </Link>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </aside>
//             )}
//           </div>

//           {/* ---------------- PAGINATION (STATIC) ---------------- */}
//           <div className="pagination" id="page-wrapper">
//             <a className="active">1</a>
//             <a>2</a>
//             <a>3</a>
//             <a>4</a>
//             <a>5</a>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }
