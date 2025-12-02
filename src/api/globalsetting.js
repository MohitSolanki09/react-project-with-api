// export const fetchGlobalSettings = async () => {
//     const url = "https://vancouver-lookout.madebyshubham.com/wp/wp-json/custom/v1/global-settings";
//     const res = await fetch(url);
//     if (!res.ok) throw new Error("Failed to fetch global settings");
//     const data = await res.json();
//     return data;
// };


export const fetchGlobalSettings = async () => {
    const url = `https://vancouver-lookout.madebyshubham.com/wp/wp-json/custom/v1/global-settings?ts=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    return res.json();
};
