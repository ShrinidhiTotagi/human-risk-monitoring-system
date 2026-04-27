"""
Threat Intelligence - Local heuristics only (no external API calls that block events)
"""
from datetime import datetime
from functools import lru_cache

KNOWN_PHISHING_KEYWORDS = [
    "paypa1", "micros0ft", "amaz0n", "g00gle", "faceb00k",
    "secure-verify", "account-confirm", "login-verify", "verify-account",
    "update-billing", "suspended-account", "otp-verify",
    "password-reset-portal", "it-portal-reset", "chase-secure-otp",
    "company-support.net", "bank-verify", "signin-secure", "webscr",
]

SUSPICIOUS_TLDS = {".tk", ".ml", ".ga", ".cf", ".gq", ".xyz", ".top", ".work", ".click"}

POPULAR_BRANDS = [
    "paypal", "amazon", "microsoft", "google", "facebook",
    "apple", "netflix", "instagram", "twitter", "linkedin",
    "ebay", "walmart", "chase", "bankofamerica", "wellsfargo",
]


@lru_cache(maxsize=2000)
def check_domain(domain: str) -> dict:
    """Fast local heuristic domain check — no network calls."""
    domain_lower = domain.lower()
    indicators = []
    sources = []

    # Known phishing keywords
    for kw in KNOWN_PHISHING_KEYWORDS:
        if kw in domain_lower:
            indicators.append(f"Known phishing keyword: {kw}")
            sources.append("Keyword Match")
            break

    # Typosquatting
    for brand in POPULAR_BRANDS:
        if brand in domain_lower and not domain_lower.endswith(f".{brand}.com") and domain_lower != f"{brand}.com":
            indicators.append(f"Possible typosquatting of {brand}")
            sources.append("Typosquatting Heuristic")
            break

    # Suspicious TLD
    if any(domain_lower.endswith(tld) for tld in SUSPICIOUS_TLDS):
        indicators.append("Suspicious TLD")
        sources.append("TLD Heuristic")

    # Excessive hyphens
    if domain_lower.count("-") > 2:
        indicators.append("Excessive hyphens in domain")
        sources.append("Structure Heuristic")

    # IP address used as domain
    parts = domain_lower.split(".")
    if len(parts) == 4 and all(p.isdigit() for p in parts):
        indicators.append("IP address used instead of domain")
        sources.append("IP Heuristic")

    # Very long domain
    if len(domain_lower) > 50:
        indicators.append("Unusually long domain name")
        sources.append("Length Heuristic")

    is_malicious = len(indicators) > 0

    return {
        "domain": domain,
        "is_malicious": is_malicious,
        "sources": list(set(sources)),
        "details": {"heuristics": {"indicators": indicators}},
        "checked_at": datetime.utcnow().isoformat(),
    }


def get_domain_reputation(domain: str) -> dict:
    result = check_domain(domain)
    if result["is_malicious"]:
        return {"score": 10, "rating": "DANGEROUS", "sources": result["sources"]}
    return {"score": 90, "rating": "SAFE", "sources": []}
