import axios from "axios";

const WP_BASE_URL = "https://vancouver-lookout.madebyshubham.com/wp/wp-json/custom/v1/page";

export const fetchPageBySlug = async (slug) => {
    if (!slug || typeof slug !== "string") {
        throw new Error("fetchPageBySlug requires a valid slug");
    }

    try {
        const response = await axios.get(`${WP_BASE_URL}/${slug}`, {
            params: {
                _ts: Date.now(),
            },
        });

        return response?.data || null;
    } catch (error) {
        console.error(`PAGE API ERROR (${slug}):`, error);
        throw error;
    }
};

