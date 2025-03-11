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
    
    // List of known multi-level domain suffixes (expand as needed)
    const knownSuffixes = ["co.uk", "com.au", "gov.uk", "ac.in"];

    // A hostname is considered a subdomain if it contains more than two parts
    const isSubdomain = parts.length > 2;

    /* 
      Extracting the base domain:
      - If the domain has a known multi-level suffix (e.g., "co.uk"), we take the last three parts.
      - Otherwise, we assume a standard domain structure and take the last two parts.

      Example:
      - "blog.example.co.uk" → ["blog", "example", "co", "uk"]
        - Since "co.uk" is a known suffix, the base domain is "example.co.uk".
      - "sub.domain.example.com" → ["sub", "domain", "example", "com"]
        - No known suffix match, so the base domain is "example.com".
    */
    const domainOptions = [parts.slice(-2).join('.'), parts.slice(-3).join('.')];
    const baseDomain = knownSuffixes.includes(domainOptions[0]) ? domainOptions[1] : domainOptions[0];

    return {
        domain: hostname,  // Full hostname of the URL
        baseDomain,        // Extracted base domain
        isSubdomain        // Boolean indicating if the hostname includes a subdomain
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
    const { baseDomain, isSubdomain } = getDomainInfo({ url });
    const cookieDomain = isSubdomain ? `.${baseDomain}` : baseDomain;
    return cookieDomain;
};


module.exports = { getDomainInfo, getCookieDomain };
