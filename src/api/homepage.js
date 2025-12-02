import axios from "axios";

const API_URL = "https://vancouver-lookout.madebyshubham.com/wp/wp-json/custom/v1/page/home-page";

export const fetchHomePage = async () => {
    try {
        const res = await axios.get(API_URL);
        return res.data;
    } catch (err) {
        console.error("HOME API ERROR:", err);
        throw err;
    }
};