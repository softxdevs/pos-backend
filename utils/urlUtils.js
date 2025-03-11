const { URL } = require('url');

/**
 * Extracts domain information from a given URL.
 * - split('.') breaks the hostname into parts.
 * - If there are more than two parts, it's considered a subdomain.
 * - slice(-2).join('.') extracts the main domain (second-level and top-level domain) 
 *   in most cases (e.g., "example.com").
 * - slice(-3).join('.') is needed when the last two parts form a known public suffix 
 *   (e.g., "co.uk", "com.au"), ensuring the correct domain is extracted.
 * 
 * Examples:
 * 
 * Case 1: Standard domains (slice(-2))
 * "app.desolint.com" -> ['app', 'desolint', 'com']
 * - slice(-2): ['desolint', 'com'] -> "desolint.com"
 * 
 * "blog.example.com" -> ['blog', 'example', 'com']
 * - slice(-2): ['example', 'com'] -> "example.com"
 * 
 * Case 2: Multi-part TLDs (slice(-3))
 * "blog.example.co.uk" -> ['blog', 'example', 'co', 'uk']
 * - slice(-2): ['co', 'uk'] -> "co.uk" (incorrect)
 * - slice(-3): ['example', 'co', 'uk'] -> "example.co.uk" (correct)
 * 
 * "news.portal.com.au" -> ['news', 'portal', 'com', 'au']
 * - slice(-2): ['com', 'au'] -> "com.au" (incorrect)
 * - slice(-3): ['portal', 'com', 'au'] -> "portal.com.au" (correct)
 * 
 * Examples:
 * getDomainInfo({ url: "https://app.desolint.com" })
 * -> { fullURL: "app.desolint.com", domain: "desolint.com", isSubdomain: true }
 * 
 * getDomainInfo({ url: "https://desolint.com" })
 * -> { fullURL: "desolint.com", domain: "desolint.com", isSubdomain: false }
 * 
 * getDomainInfo({ url: "https://blog.example.co.uk" })
 * -> { fullURL: "blog.example.co.uk", domain: "example.co.uk", isSubdomain: true }
 */
const getDomainInfo = ({ url }) => {
    const { hostname } = new URL(url);
    const parts = hostname.split('.');  
    const knownSuffixes = ["co.uk", "com.au", "gov.uk", "ac.in"]; // Expand as needed
    const isSubdomain = parts.length > 2;

    const domainOptions = [parts.slice(-2).join('.'), parts.slice(-3).join('.')];


     const domain = knownSuffixes.includes(domainOptions[0]) ? domainOptions[1] : domainOptions[0];

    return {
        fullURL: hostname,
        domain,
        isSubdomain
    };
};


/**
 * Returns the appropriate cookie domain.
 * If the URL has a subdomain, it prepends a dot (.) to the domain.
 * 
 * Examples:
 * getCookieDomain("https://app.desolint.com") -> ".desolint.com"
 * getCookieDomain("https://desolint.com") -> "desolint.com"
 * getCookieDomain("https://blog.example.co.uk") -> ".example.co.uk"
 */
const getCookieDomain = (url) => {
    const { domain, isSubdomain } = getDomainInfo({ url });
    const cookieDomain = isSubdomain ? `.${domain}` : domain;
    return cookieDomain;
};


module.exports = { getDomainInfo, getCookieDomain };
