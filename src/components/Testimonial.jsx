// import React, { useEffect } from "react";
// import $ from "jquery";
// import "slick-carousel"
// import "../assets/css/pages/Home.css";
// import '../assets/css/Responsive/Home_Responsive.css'

// import visitorPhoto from "../assets/images/Home/visitor_right.jpg";
// import visitorPhoto1 from "../assets/images/Home/visitor_right_1.png";
// import visitorPhoto2 from "../assets/images/Home/visitor_right_2.png";

// import quoteIcon from "../assets/images/Home/quotes.svg";
// import visitorLines from "../assets/images/Home/visitor_lines.svg";

// export default function Testimonial() {

//     useEffect(() => {

//         /* ============================
//            1) FAQ OPEN + AUTO-CLOSE LOGIC
//         ============================ */
//         const faqItems = document.querySelectorAll(".faq-item");

//         faqItems.forEach((item) => {
//             item.addEventListener("toggle", () => {
//                 if (item.open) {
//                     faqItems.forEach((other) => {
//                         if (other !== item) other.removeAttribute("open");
//                     });
//                 }
//             });
//         });

//         // Open first FAQ default
//         if (faqItems.length > 0) {
//             faqItems[0].setAttribute("open", "");
//         }



//         /* ============================
//            2) FAQ CLOSE ANIMATION
//         ============================ */
//         const faqCloseItems = document.querySelectorAll("details.faq-item");

//         faqCloseItems.forEach((faq) => {
//             const onToggle = () => {
//                 if (!faq.open) {
//                     faq.classList.add("is-closing");
//                     setTimeout(() => faq.classList.remove("is-closing"), 500);
//                 }
//             };

//             faq.addEventListener("toggle", onToggle);
//             faq._cleanupToggle = onToggle; // store cleanup handler
//         });



//         /* ============================
//            3) Scroll Animation (Lookout)
//         ============================ */
//         const section = document.querySelector(".section-lookout");
//         const card = section?.querySelector(".lookout-card");

//         const onScroll = () => {
//             if (!section || !card) return;

//             const secRect = section.getBoundingClientRect();
//             const cardRect = card.getBoundingClientRect();
//             const viewH = window.innerHeight;

//             const inView =
//                 secRect.top < viewH * 0.7 && secRect.bottom > viewH * 0.25;
//             const covered = cardRect.top < 160;

//             if (inView && !covered) {
//                 section.classList.add("active");
//                 section.classList.remove("covered");
//             } else if (inView && covered) {
//                 section.classList.add("covered");
//                 section.classList.remove("active");
//             } else {
//                 section.classList.remove("active", "covered");
//             }
//         };

//         window.addEventListener("scroll", onScroll);



//         /* ============================
//            4) Slick Logos Slider
//         ============================ */
//         const initLogosSlider = () => {
//             if (
//                 window.$ &&
//                 window.$(".mv-logos").length > 0 &&
//                 !window.$(".mv-logos").hasClass("slick-initialized")
//             ) {
//                 window.$(".mv-logos").slick({
//                     slidesToShow: 6,
//                     slidesToScroll: 1,
//                     infinite: true,
//                     autoplay: true,
//                     autoplaySpeed: 0,
//                     speed: 4000,
//                     cssEase: "linear",
//                     arrows: false,
//                     dots: false,
//                     pauseOnHover: false,
//                     variableWidth: true,
//                     centerMode: false,
//                     swipe: false,
//                     touchMove: false,
//                 });
//             }
//         };

//         setTimeout(initLogosSlider, 50);



//         /* ============================
//            5) Testimonial Slider
//         ============================ */
//         // const initTestimonialSlider = () => {
//         //     const slider = window.$(".t-slider");

//         //     if (slider.length > 0 && !slider.hasClass("slick-initialized")) {
//         //         slider.slick({
//         //             slidesToShow: 1,
//         //             slidesToScroll: 1,
//         //             infinite: true,
//         //             autoplay: false,
//         //             arrows: false,
//         //             dots: true,
//         //             fade: true,
//         //             cssEase: "linear",
//         //             customPaging: function () {
//         //                 return '<span class="t-dot"></span>';
//         //             },
//         //         });
//         //     }
//         // };

//         // setTimeout(initTestimonialSlider, 50);

//         const initTestimonialSlider = () => {
//             const slider = window.$(".t-slider");

//             if (slider.length > 0 && !slider.hasClass("slick-initialized")) {
//                 slider.slick({
//                     slidesToShow: 1,
//                     slidesToScroll: 1,
//                     infinite: true,
//                     autoplay: true,
//                     autoplaySpeed: 2500,
//                     arrows: false,
//                     dots: true,
//                     fade: true,
//                     speed: 600,
//                     cssEase: "linear",
//                     pauseOnHover: false,
//                     customPaging: function () {
//                         return '<span class="t-dot"></span>';
//                     }
//                 });

//                 // 🔥 VERY IMPORTANT – Force slick to recalc width & start autoplay
//                 setTimeout(() => {
//                     slider.slick("setPosition");
//                 }, 500);
//             }
//         };

//         // Increase delay so DOM is fully rendered
//         setTimeout(initTestimonialSlider, 300);


//         const faqs = document.querySelectorAll(".faq-item");

//         faqs.forEach((faq) => {
//             const summary = faq.querySelector("summary");
//             const content = faq.querySelector(".faq-item_content");

//             if (!summary || !content) return;

//             summary.addEventListener("click", (e) => {
//                 e.preventDefault();

//                 const isOpen = faq.hasAttribute("open");

//                 if (!isOpen) {
//                     /* ----------- OPEN (smooth) ----------- */

//                     faq.setAttribute("open", "");

//                     // Reset animation state
//                     content.style.transition = "none";
//                     content.style.maxHeight = "0px";

//                     // Apply instantly
//                     void content.offsetHeight;

//                     // Enable transition
//                     content.style.transition = "max-height 0.45s ease";

//                     // Animate to full content height
//                     content.style.maxHeight = content.scrollHeight + "px";

//                 } else {
//                     /* ----------- CLOSE (smooth) ----------- */

//                     const fullHeight = content.scrollHeight;

//                     content.style.transition = "none";
//                     content.style.maxHeight = fullHeight + "px";

//                     void content.offsetHeight;

//                     content.style.transition = "max-height 0.45s ease";
//                     content.style.maxHeight = "0px";

//                     // Remove open AFTER animation
//                     const end = (e) => {
//                         if (e.propertyName === "max-height") {
//                             faq.removeAttribute("open");
//                             content.style.maxHeight = "";
//                             content.removeEventListener("transitionend", end);
//                         }
//                     };

//                     content.addEventListener("transitionend", end);
//                 }
//             });
//         });

//         /* ============================
//            CLEANUP on unmount
//         ============================ */
//         return () => {
//             // remove scroll
//             window.removeEventListener("scroll", onScroll);

//             // remove FAQ closing listeners
//             faqCloseItems.forEach((faq) => {
//                 if (faq._cleanupToggle) {
//                     faq.removeEventListener("toggle", faq._cleanupToggle);
//                 }
//             });
//             faqs.forEach((faq) => {
//                 const summary = faq.querySelector("summary");
//                 const clone = summary.cloneNode(true);
//                 summary.parentNode.replaceChild(clone, summary);
//             });
//         };

//     }, []);

//     return (
//         <div>
//             <section className="t-section">
//                 <div className="canvas">
//                     <div className="t-wrap">

//                         <div className="t-title">
//                             <span className="t-eyebrow">TESTIMONIALS</span>
//                             <h2 className="t-h2">Visitor&apos;s Experiences</h2>
//                         </div>

//                         <div className="t-slider">
//                             {/* Slide 1 */}
//                             <div className="t-slide">
//                                 <div className="t-row">
//                                     <div className="t-photo">
//                                         <img src={visitorPhoto} alt="Vancouver night view" />
//                                     </div>

//                                     <article className="t-card">
//                                         <p className="t-quote">
//                                             This was an amazing way to see the entire city from the sky.
//                                             Loved being able to read all about the city's landmarks, see
//                                             the port and the skyline… this is a must-do for anyone visiting
//                                             Vancouver.
//                                         </p>

//                                         <div className="quote-image">
//                                             <p className="t-author">– Visitor from Australia</p>
//                                             <img src={quoteIcon} alt="quote icon" />
//                                         </div>
//                                     </article>
//                                 </div>
//                             </div>
//                             {/* Slide 2 */}
//                             <div className="t-slide">
//                                 <div className="t-row">
//                                     <div className="t-photo">
//                                         <img src={visitorPhoto1} alt="Vancouver night view" />
//                                     </div>

//                                     <article className="t-card">
//                                         <p className="t-quote">
//                                             That was sooo exciting when you go up in the very quick glass elevator about 130 meters high, or actually 168 meters above sea level! You can see all of Vancouver’s attractions from above. Inside, there are pictures of different Vancouver spots with their history, and there’s even a QR code you can scan to listen to the guide. Highly recommend it!
//                                         </p>

//                                         <div className="quote-image">
//                                             <p className="t-author"> – Local Guide</p>
//                                             <img src={quoteIcon} alt="quote icon" />
//                                         </div>
//                                     </article>
//                                 </div>
//                             </div>
//                             {/* Slide 3 */}
//                             <div className="t-slide">
//                                 <div className="t-row">
//                                     <div className="t-photo">
//                                         <img src={visitorPhoto2} alt="Vancouver night view" />
//                                     </div>

//                                     <article className="t-card">
//                                         <p className="t-quote">
//                                             First time visit here as visited Vancouver couple times. Great view for 360 degree view of all the directions of the city, in a sunny day. Drawback is they will close before sunset, so you cannot come for a night view. But probably they are worried about the safety in downtown for that.
//                                         </p>

//                                         <div className="quote-image">
//                                             <p className="t-author"> – Visitor from Canada</p>
//                                             <img src={quoteIcon} alt="quote icon" />
//                                         </div>
//                                     </article>
//                                 </div>
//                             </div>

//                         </div>
//                         {/* Lines Decoration */}
//                         <img src={visitorLines} alt="" className="linesx" />
//                     </div>
//                 </div>
//             </section>
//         </div>
//     )
// }





















import React, { useEffect } from "react";
import "slick-carousel";

import "../assets/css/pages/Home.css";
import "../assets/css/Responsive/Home_Responsive.css";

import quoteIcon from "../assets/images/Home/quotes.svg";
import visitorLines from "../assets/images/Home/visitor_lines.svg";

export default function Testimonial({ data }) {

    // initialize slick slider AFTER DOM updates
    useEffect(() => {
        if (!data) return;

        setTimeout(() => {
            const slider = window.$(".t-slider");

            if (slider.length > 0 && !slider.hasClass("slick-initialized")) {
                slider.slick({
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    infinite: true,
                    autoplay: true,
                    autoplaySpeed: 2500,
                    arrows: false,
                    dots: true,
                    fade: true,
                    speed: 600,
                    cssEase: "linear",
                    pauseOnHover: false,
                    customPaging: () => '<span class="t-dot"></span>',
                });

                setTimeout(() => slider.slick("setPosition"), 300);
            }
        }, 300);
    }, [data]);

    if (!data) return null;

    // Safely get slides array - ensure it's always an array
    const slides = data.slides && Array.isArray(data.slides) ? data.slides : [];

    return (
        <section className="t-section">
            <div className="canvas">
                <div className="t-wrap">

                    <div className="t-title" data-stagger-index="0">
                        <span className="t-eyebrow">{data.eyebrow}</span>
                        <h2 className="t-h2">{data.title}</h2>
                    </div>

                    <div className="t-slider" data-stagger-index="1">

                        {slides.map((item, index) => (
                            <div className="t-slide" key={index}>
                                <div className="t-row">

                                    {/* IMAGE */}
                                    <div className="t-photo" data-stagger-index={index * 2 + 2}>
                                        <img src={item.image?.url} alt="Visitor" />
                                    </div>

                                    {/* TEXT */}
                                    <article className="t-card" data-stagger-index={index * 2 + 3}>
                                        <p className="t-quote">{item.quote}</p>

                                        <div className="quote-image">
                                            <p className="t-author">{item.author}</p>
                                            <img src={quoteIcon} alt="quote" />
                                        </div>
                                    </article>

                                </div>
                            </div>
                        ))}

                    </div>

                    <img src={visitorLines} alt="" className="linesx" />
                </div>
            </div>
        </section>
    );
}
