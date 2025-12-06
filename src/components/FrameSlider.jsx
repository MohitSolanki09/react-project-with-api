import React from 'react'
import Slider from "react-slick"
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"

// Mobile frame
import mobileFrame from "../assets/images/About/mobile.png";

// Flags
import flag1 from "../assets/images/About/card_1_logo.svg";
import flag2 from "../assets/images/About/card_2_logo.svg";
import flag3 from "../assets/images/About/card_3_logo.svg";
import flag4 from "../assets/images/About/card_4_logo.svg";
import flag5 from "../assets/images/AudioTour/card_9_logo.svg";

import arrowRightUp from "../assets/images/Home/Arrow Right Up.svg";

// Slider images
import slide1 from "../assets/images/About/view_slider1_img.jpg";
import slide2 from "../assets/images/About/view_slider2_img.jpg";
import slide3 from "../assets/images/About/view_slider3_img.jpg";
import slide4 from "../assets/images/About/view_slider4_img.jpg";
import slide5 from "../assets/images/About/view_slider5_img.jpg";

export default function FrameSlider() {
    const sliderImages = [slide1, slide2, slide3, slide4, slide5];

    const settings = {
        infinite: true,
        centerMode: true,
        centerPadding: "0px",
        slidesToShow: 5,
        slidesToScroll: 1,
        speed: 500,
        swipeToSlide: true,
        autoplay: true,
        autoplaySpeed: 3000,
        pauseOnHover: false,
        pauseOnFocus: false,
        arrows: false,
        dots: false,
        responsive: [
            {
                breakpoint: 1200,
                settings: {
                    slidesToShow: 5,
                }
            },
            {
                breakpoint: 992,
                settings: {
                    slidesToShow: 3,
                }
            },
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: 3,
                }
            },
            {
                breakpoint: 480,
                settings: {
                    slidesToShow: 3,
                }
            }
        ]
    };

    return (
            <div className="social">
                <div className="social-header">
                    <h2>
                        Share your <span>Vancouver view</span> from above with everyone
                    </h2>

                    <p className="tagline">
                        TAG US @VANCOUVERLOOKOUT — <strong>#SEEITALLFROMHERE</strong>
                    </p>

                    <button className="social-btn">
                        <p>Let's See Your View</p>
                        <img src={arrowRightUp} alt="Arrow Right Up" />
                    </button>
                </div>

            <div className="slider-wrapper">
                <div className="mobile-frame">
                        <img src={mobileFrame} alt="Mobile Frame" />
                    </div>

                    <img src={flag1} className="flag flag1" alt="flag1" />
                    <img src={flag2} className="flag flag2" alt="flag2" />
                    <img src={flag3} className="flag flag3" alt="flag3" />
                    <img src={flag4} className="flag flag4" alt="flag4" />
                    <img src={flag5} className="flag flag5" alt="flag5" />

                <Slider {...settings}>
                    {sliderImages.map((img, index) => (
                        <div className="frame-slide" key={index}>
                            <img src={img} alt={`View ${index + 1}`} />
                            </div>
                        ))}
                </Slider>
            </div>
        </div>
    )
}
