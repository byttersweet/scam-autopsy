import ipaddress
import re
from typing import Any
from urllib.parse import parse_qs, urlparse


URL_SHORTENERS = {
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "goo.gl",
    "ow.ly",
    "is.gd",
    "buff.ly",
    "cutt.ly",
    "rb.gy",
    "shorturl.at",
    "tiny.cc",
    "rebrand.ly",
}

SUSPICIOUS_TLDS = {
    "xyz",
    "top",
    "click",
    "tk",
    "ml",
    "ga",
    "cf",
    "gq",
    "work",
    "vip",
    "buzz",
    "loan",
    "win",
}

IMPERSONATED_BRANDS = {
    "paypal": ("paypal.com",),
    "paypa1": (),
    "amazon": ("amazon.com", "amazon.in", "amazon.co.uk"),
    "amaz0n": (),
    "google": ("google.com", "accounts.google.com"),
    "g00gle": (),
    "microsoft": ("microsoft.com", "live.com", "outlook.com"),
    "apple": ("apple.com", "icloud.com"),
    "netflix": ("netflix.com",),
    "hdfc": ("hdfcbank.com",),
    "icici": ("icicibank.com",),
    "sbi": ("sbi.co.in", "onlinesbi.sbi"),
    "axis": ("axisbank.com",),
    "dhl": ("dhl.com",),
    "fedex": ("fedex.com",),
    "ups": ("ups.com",),
    "usps": ("usps.com",),
    "indiapost": ("indiapost.gov.in",),
    "whatsapp": ("whatsapp.com",),
    "telegram": ("telegram.org", "t.me"),
    "binance": ("binance.com",),
}

SUSPICIOUS_QUERY_PARAMS = {
    "token",
    "otp",
    "verify",
    "login",
    "password",
    "pin",
    "kyc",
    "redirect",
    "next",
    "session",
    "auth",
}

SUSPICIOUS_PATH_TOKENS = {
    "verify",
    "kyc",
    "login",
    "signin",
    "update",
    "confirm",
    "suspend",
    "unlock",
    "refund",
    "claim",
    "reward",
    "secure",
    "billing",
    "otp",
}


def _is_ip_address(hostname: str) -> bool:
    stripped = hostname.strip("[]")
    try:
        ipaddress.ip_address(stripped)
        return True
    except ValueError:
        return False


def _matches_official_domain(hostname: str, official_domains: tuple[str, ...]) -> bool:
    for official in official_domains:
        if hostname == official or hostname.endswith(f".{official}"):
            return True
    return False


def inspect_url_structure(raw_url: str) -> dict[str, Any]:
    """Perform purely static, structural inspection of a URL without making network requests."""
    parsed = urlparse(raw_url.strip())
    scheme = (parsed.scheme or "").lower()
    hostname = (parsed.hostname or "").lower()
    netloc = parsed.netloc or ""
    path = (parsed.path or "").lower()
    query_params = parse_qs(parsed.query, keep_blank_values=True)

    flags: list[dict[str, str]] = []

    if not hostname:
        flags.append({
            "code": "INVALID_HOSTNAME",
            "severity": "HIGH",
            "detail": "URL does not contain a valid hostname.",
        })
        return {
            "url": raw_url,
            "scheme": scheme,
            "hostname": hostname,
            "subdomain_count": 0,
            "is_https": scheme == "https",
            "is_ip_host": False,
            "is_shortener": False,
            "suspicious_score": 25,
            "flags": flags,
        }

    is_https = scheme == "https"
    if not is_https:
        flags.append({
            "code": "NO_HTTPS",
            "severity": "MEDIUM",
            "detail": f"Uses '{scheme}' instead of encrypted 'https' transport.",
        })

    if "@" in netloc:
        flags.append({
            "code": "USERINFO_IN_URL",
            "severity": "HIGH",
            "detail": "Contains '@' before the real hostname, a common visual deception trick.",
        })

    is_ip = _is_ip_address(hostname)
    if is_ip:
        flags.append({
            "code": "IP_ADDRESS_HOST",
            "severity": "HIGH",
            "detail": "Uses a raw IP address instead of a registered domain name.",
        })

    labels = [label for label in hostname.split(".") if label]
    subdomain_count = max(0, len(labels) - 2) if not is_ip else 0
    if subdomain_count >= 2:
        flags.append({
            "code": "EXCESSIVE_SUBDOMAINS",
            "severity": "MEDIUM",
            "detail": f"Hostname has {subdomain_count} subdomain levels ({hostname}), which can hide the true root domain.",
        })

    if any(label.startswith("xn--") for label in labels):
        flags.append({
            "code": "PUNYCODE_IDN",
            "severity": "HIGH",
            "detail": "Contains punycode ('xn--') encoding, which may indicate a homograph lookalike domain.",
        })

    is_shortener = hostname in URL_SHORTENERS or any(hostname.endswith(f".{s}") for s in URL_SHORTENERS)
    if is_shortener:
        flags.append({
            "code": "URL_SHORTENER",
            "severity": "MEDIUM",
            "detail": f"Uses link shortener '{hostname}', obscuring the final destination.",
        })

    tld = labels[-1] if labels and not is_ip else ""
    if tld in SUSPICIOUS_TLDS:
        flags.append({
            "code": "HIGH_ABUSE_TLD",
            "severity": "MEDIUM",
            "detail": f"Uses '.{tld}' top-level domain frequently seen in disposable phishing links.",
        })

    if hostname.count("-") >= 3:
        flags.append({
            "code": "HYPHENATED_DOMAIN",
            "severity": "MEDIUM",
            "detail": "Hostname contains multiple hyphens, common in spoofed verification domains.",
        })

    for brand, official_domains in IMPERSONATED_BRANDS.items():
        if brand in hostname and not _matches_official_domain(hostname, official_domains):
            flags.append({
                "code": "BRAND_LOOKALIKE",
                "severity": "HIGH",
                "detail": f"Hostname references '{brand}' while not matching official domains ({', '.join(official_domains) or 'none'}).",
            })
            break

    matched_path_tokens = sorted(
        {tok for tok in SUSPICIOUS_PATH_TOKENS if re.search(rf"(?:^|[/\-_]){re.escape(tok)}(?:$|[/\-_.])", path)}
    )
    if matched_path_tokens:
        flags.append({
            "code": "SENSITIVE_PATH_KEYWORDS",
            "severity": "MEDIUM",
            "detail": f"URL path contains action/credential terms: {', '.join(matched_path_tokens)}.",
        })

    matched_query = sorted({k.lower() for k in query_params.keys() if k.lower() in SUSPICIOUS_QUERY_PARAMS})
    if matched_query:
        flags.append({
            "code": "SUSPICIOUS_QUERY_PARAMS",
            "severity": "MEDIUM",
            "detail": f"Query string includes sensitive parameter names: {', '.join(matched_query)}.",
        })

    if parsed.port and parsed.port not in (80, 443):
        flags.append({
            "code": "NON_STANDARD_PORT",
            "severity": "MEDIUM",
            "detail": f"Uses non-standard port :{parsed.port}.",
        })

    severity_weights = {"HIGH": 25, "MEDIUM": 12, "LOW": 5}
    raw_score = sum(severity_weights.get(flag["severity"], 0) for flag in flags)

    return {
        "url": raw_url,
        "scheme": scheme,
        "hostname": hostname,
        "subdomain_count": subdomain_count,
        "is_https": is_https,
        "is_ip_host": is_ip,
        "is_shortener": is_shortener,
        "path": parsed.path or "/",
        "query_param_keys": list(query_params.keys()),
        "suspicious_score": min(100, raw_score),
        "flags": flags,
        "note": "Structural check only. SCAM AUTOPSY did not visit or resolve this URL.",
    }
