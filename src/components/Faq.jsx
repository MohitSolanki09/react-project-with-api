// import React, { useEffect } from "react";
// import $ from "jquery";
// import "slick-carousel"
// import "../assets/css/pages/Home.css";
// import '../assets/css/Responsive/Home_Responsive.css'

// import arrowRightUp from "../assets/images/Home/Arrow Right Up.svg";
// export default function Faq() {

//     // useEffect(() => {
//     //     // Run AFTER the HTML is fully rendered
//     //     const timer = setTimeout(() => {
//     //         const faqItems = document.querySelectorAll("details.faq-item");

//     //         faqItems.forEach((faq) => {
//     //             const summary = faq.querySelector("summary");
//     //             const content = faq.querySelector(".faq-item_content");

//     //             if (!summary || !content) return;

//     //             // Remove old listeners (IMPORTANT)
//     //             const newSummary = summary.cloneNode(true);
//     //             summary.parentNode.replaceChild(newSummary, summary);

//     //             newSummary.addEventListener("click", (e) => {
//     //                 e.preventDefault();

//     //                 const isOpen = faq.hasAttribute("open");

//     //                 // CLOSE OTHERS
//     //                 faqItems.forEach((other) => {
//     //                     if (other !== faq) {
//     //                         other.removeAttribute("open");
//     //                         const oc = other.querySelector(".faq-item_content");
//     //                         if (oc) oc.style.maxHeight = "0px";
//     //                     }
//     //                 });

//     //                 // OPEN
//     //                 if (!isOpen) {
//     //                     faq.setAttribute("open", "");
//     //                     content.style.maxHeight = content.scrollHeight + "px";
//     //                     return;
//     //                 }

//     //                 // CLOSE
//     //                 content.style.maxHeight = "0px";
//     //                 faq.removeAttribute("open");
//     //             });
//     //         });

//     //         // OPEN FIRST FAQ by default
//     //         if (faqItems.length > 0) {
//     //             const first = faqItems[0];
//     //             const fc = first.querySelector(".faq-item_content");
//     //             first.setAttribute("open", "");
//     //             fc.style.maxHeight = fc.scrollHeight + "px";
//     //         }
//     //     }, 200);

//     //     return () => clearTimeout(timer);
//     // }, []);


//     useEffect(() => {
//         const timer = setTimeout(() => {
//             const faqItems = document.querySelectorAll("details.faq-item");

//             faqItems.forEach((faq) => {
//                 const summary = faq.querySelector("summary");
//                 const content = faq.querySelector(".faq-item_content");

//                 if (!summary || !content) return;

//                 // Remove previous listeners
//                 const newSummary = summary.cloneNode(true);
//                 summary.parentNode.replaceChild(newSummary, summary);

//                 newSummary.addEventListener("click", (e) => {
//                     e.preventDefault();

//                     const isOpen = faq.hasAttribute("open");

//                     // CLOSE OTHER ITEMS
//                     faqItems.forEach((other) => {
//                         if (other !== faq) {
//                             other.removeAttribute("open");
//                             const oc = other.querySelector(".faq-item_content");
//                             if (oc) oc.style.maxHeight = "0px";
//                         }
//                     });

//                     // OPEN (smooth)
//                     if (!isOpen) {
//                         faq.setAttribute("open", "");

//                         content.style.transition = "none";
//                         content.style.maxHeight = "0px";

//                         // Force reflow
//                         void content.offsetHeight;

//                         content.style.transition = "max-height 0.4s ease";
//                         content.style.maxHeight = content.scrollHeight + "px";
//                         return;
//                     }

//                     // CLOSE (smooth)
//                     content.style.transition = "max-height 0.4s ease";
//                     content.style.maxHeight = "0px";

//                     const end = (ev) => {
//                         if (ev.propertyName === "max-height") {
//                             faq.removeAttribute("open");
//                             content.removeEventListener("transitionend", end);
//                         }
//                     };

//                     content.addEventListener("transitionend", end);
//                 });
//             });

//             // Default open first
//             if (faqItems.length > 0) {
//                 const first = faqItems[0];
//                 const fc = first.querySelector(".faq-item_content");
//                 first.setAttribute("open", "");
//                 fc.style.maxHeight = fc.scrollHeight + "px";
//             }
//         }, 150);

//         return () => clearTimeout(timer);
//     }, []);


//     return (
//         <div>
//             {/* section 6 */}
//             <section className="faq">
//                 <div className="canvas">
//                     <div className="faq__inner">

//                         {/* Title */}
//                         <div className="title-sec">
//                             <div className="faq__eyebrow">Frequently Asked Questions</div>
//                             <h1 className="faq__title">Everything You Need to Know</h1>
//                         </div>

//                         {/* FAQ LIST */}
//                         <div className="faq__list">

//                             <div className="faq-row">
//                                 <details className="faq-item faq-item--lead" open>
//                                     <summary className="faq-item_summary">
//                                         What is the Vancouver Lookout?
//                                     </summary>
//                                     <div className="faq-item_content" data-animate>
//                                         Vancouver Lookout is an observation tower offering panoramic
//                                         views of the city, mountains, and ocean from a glass elevator
//                                         ride to the top.
//                                     </div>
//                                 </details>
//                             </div>

//                             <div className="faq-row">
//                                 <details className="faq-item">
//                                     <summary className="faq-item_summary">
//                                         How high is the Vancouver Lookout?
//                                     </summary>
//                                     <div className="faq-item_content" data-animate>
//                                         The tower stands approximately 168 meters above street level
//                                         at its viewing deck.
//                                     </div>
//                                 </details>
//                             </div>

//                             <div className="faq-row">
//                                 <details className="faq-item">
//                                     <summary className="faq-item_summary">
//                                         When was the Vancouver Lookout established?
//                                     </summary>
//                                     <div className="faq-item_content" data-animate>
//                                         It opened in 1977 as part of the Harbour Centre complex.
//                                     </div>
//                                 </details>
//                             </div>

//                             <div className="faq-row">
//                                 <details className="faq-item">
//                                     <summary className="faq-item_summary">
//                                         Are there any special experiences available?
//                                     </summary>
//                                     <div className="faq-item_content" data-animate>
//                                         Seasonal events and guided highlights are offered; check the
//                                         venue’s schedule for current options.
//                                     </div>
//                                 </details>
//                             </div>

//                             <div className="faq-row">
//                                 <details className="faq-item">
//                                     <summary className="faq-item_summary">
//                                         Is the Vancouver Lookout accessible?
//                                     </summary>
//                                     <div className="faq-item_content" data-animate>
//                                         Yes—elevators, accessible washrooms, and wide pathways are
//                                         provided for a smoother visit.
//                                     </div>
//                                 </details>
//                             </div>

//                         </div>

//                         {/* CTA */}
//                         <div className="faq_cta">
//                             <a className="pill" href="#" aria-label="View all frequently asked questions">
//                                 View All Frequently Asked Questions
//                                 <img src={arrowRightUp} alt="right arrow up" />
//                             </a>
//                         </div>

//                     </div>
//                 </div>
//             </section>
//             {/* section 6 over */}
//         </div>
//     )
// }





















import React, { useEffect, useState } from "react";
import { fetchGlobalSettings } from "../api/globalsetting";
import arrowRightUp from "../assets/images/Home/Arrow Right Up.svg";
import "../assets/css/pages/Home.css";
import "../assets/css/Responsive/Home_Responsive.css";

export default function Faq({ data }) {
    const [faq, setFaq] = useState(data || null);

    useEffect(() => {
        if (data) {
            setFaq(data);
            return;
        }

        let isMounted = true;
        fetchGlobalSettings()
            .then((res) => {
                if (!isMounted) return;
                setFaq(res.faq || null);
            })
            .catch((err) => console.error("FAQ API ERROR:", err));

        return () => {
            isMounted = false;
        };
    }, [data]);

    useEffect(() => {
        if (!faq) return;

        const timer = setTimeout(() => {
            const faqItems = document.querySelectorAll("details.faq-item");

            faqItems.forEach((faq) => {
                const summary = faq.querySelector("summary");
                const content = faq.querySelector(".faq-item_content");

                if (!summary || !content) return;

                const newSummary = summary.cloneNode(true);
                summary.parentNode.replaceChild(newSummary, summary);

                newSummary.addEventListener("click", (e) => {
                    e.preventDefault();

                    const isOpen = faq.hasAttribute("open");

                    // CLOSE OTHERS
                    faqItems.forEach((other) => {
                        if (other !== faq) {
                            other.removeAttribute("open");
                            const oc = other.querySelector(".faq-item_content");
                            if (oc) oc.style.maxHeight = "0px";
                        }
                    });

                    // OPEN
                    if (!isOpen) {
                        faq.setAttribute("open", "");
                        content.style.transition = "none";
                        content.style.maxHeight = "0px";

                        void content.offsetHeight;

                        content.style.transition = "max-height 0.4s ease";
                        content.style.maxHeight = content.scrollHeight + "px";
                        return;
                    }

                    // CLOSE
                    content.style.transition = "max-height 0.4s ease";
                    content.style.maxHeight = "0px";

                    const end = (ev) => {
                        if (ev.propertyName === "max-height") {
                            faq.removeAttribute("open");
                            content.removeEventListener("transitionend", end);
                        }
                    };

                    content.addEventListener("transitionend", end);
                });
            });

            // OPEN FIRST BY DEFAULT
            if (faqItems.length > 0) {
                const first = faqItems[0];
                const fc = first.querySelector(".faq-item_content");
                first.setAttribute("open", "");
                fc.style.maxHeight = fc.scrollHeight + "px";
            }
        }, 150);

        return () => clearTimeout(timer);
    }, [faq]);

    if (!faq) return null;

    return (
        <section className="faq">
            <div className="canvas">
                <div className="faq__inner">


                    <div className="title-sec">
                        <div className="faq__eyebrow">{faq.eyebrow}</div>
                        <h1 className="faq__title">{faq.title}</h1>
                    </div>


                    <div className="faq__list">
                        {faq.items?.map((item, index) => (
                            <div className="faq-row" key={index}>
                                <details
                                    className={`faq-item ${index === 0 ? "faq-item--lead" : ""}`}
                                >
                                    <summary className="faq-item_summary">
                                        {item.question}
                                    </summary>

                                    <div className="faq-item_content">
                                        {item.answer}
                                    </div>
                                </details>
                            </div>
                        ))}
                    </div>


                    <div className="faq_cta">
                        <a className="pill" href={faq.cta_url || "#"}>
                            {faq.cta_text}
                            <img src={arrowRightUp} alt="Right arrow up" />
                        </a>
                    </div>

                </div>
            </div>
        </section>
    );
}
