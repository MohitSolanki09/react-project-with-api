import axios from "axios";

const BLOG_BASE_URL = "https://vancouver-lookout.madebyshubham.com/wp/wp-json/custom/v1/blog";

export const fetchBlogList = async (category = "all", page = 1) => {
    try {
        const response = await axios.get(BLOG_BASE_URL, {
            params: {
                category: category === "all" ? "all" : category,
                page: page,
                _ts: Date.now(),
            },
        });

        return response?.data || null;
    } catch (error) {
        console.error(`BLOG LIST API ERROR (category: ${category}, page: ${page}):`, error);
        throw error;
    }
};

export const fetchBlogBySlug = async (slug) => {
    if (!slug || typeof slug !== "string") {
        throw new Error("fetchBlogBySlug requires a valid slug");
    }

    try {
        const response = await axios.get(`${BLOG_BASE_URL}/${slug}`, {
            params: {
                _ts: Date.now(),
            },
        });

        return response?.data || null;
    } catch (error) {
        console.error(`BLOG DETAIL API ERROR (slug: ${slug}):`, error);
        throw error;
    }
};

