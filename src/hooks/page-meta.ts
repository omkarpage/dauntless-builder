import { useEffect } from "react";

export interface PageMeta {
    title?: string;
    description?: string;
    image?: string;
}

const appName = "Dauntless Builder";
const defaultDescription = "Create and share Dauntless builds with your friends!";

const setMeta = (property: string, content: string, isName = false): void => {
    const selector = isName ? `meta[name="${property}"]` : `meta[property="${property}"]`;
    let el = document.head.querySelector<HTMLMetaElement>(selector);
    if (!el) {
        el = document.createElement("meta");
        el.setAttribute(isName ? "name" : "property", property);
        document.head.appendChild(el);
    }
    el.content = content;
};

/**
 * Sets document title and Open Graph metadata for the current page.
 */
export const usePageMeta = ({ title, description, image }: PageMeta): void => {
    const fullTitle = title ? `${title} | ${appName}` : appName;
    const fullDescription = description || defaultDescription;

    useEffect(() => {
        document.title = fullTitle;
        setMeta("description", fullDescription, true);
        setMeta("og:site_name", appName);
        setMeta("og:title", fullTitle);
        setMeta("og:description", fullDescription);
        setMeta("og:type", "website");
        if (image) {
            setMeta("og:image", image);
        }
    }, [fullTitle, fullDescription, image]);
};

export default usePageMeta;