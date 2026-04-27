import re
from urllib.parse import urlparse

def build_features(url: str) -> dict:
    parsed = urlparse(url)
    hostname = parsed.hostname or ""
    path = parsed.path or ""
    query = parsed.query or ""

    sensitive = ["login", "verify", "secure", "bank", "account", "update", "confirm"]
    brands = ["paypal", "google", "amazon", "apple", "microsoft", "facebook"]

    f = {}
    f["NumDots"] = url.count(".")
    f["SubdomainLevel"] = max(len(hostname.split(".")) - 2, 0)
    f["PathLevel"] = path.count("/")
    f["UrlLength"] = len(url)
    f["NumDash"] = url.count("-")
    f["NumDashInHostname"] = hostname.count("-")
    f["AtSymbol"] = 1 if "@" in url else 0
    f["TildeSymbol"] = 1 if "~" in url else 0
    f["NumUnderscore"] = url.count("_")
    f["NumPercent"] = url.count("%")
    f["NumQueryComponents"] = query.count("=")
    f["NumAmpersand"] = url.count("&")
    f["NumHash"] = url.count("#")
    f["NumNumericChars"] = sum(c.isdigit() for c in url)
    f["NoHttps"] = 0 if url.startswith("https") else 1
    f["RandomString"] = 1 if re.search(r"[a-z0-9]{12,}", hostname) else 0
    f["IpAddress"] = 1 if re.match(r"^\d+\.\d+\.\d+\.\d+$", hostname) else 0
    f["DomainInSubdomains"] = 1 if any(b in hostname.split(".")[:-2] for b in brands) else 0
    f["DomainInPaths"] = 1 if any(b in path.lower() for b in brands) else 0
    f["HttpsInHostname"] = 1 if "https" in hostname else 0
    f["HostnameLength"] = len(hostname)
    f["PathLength"] = len(path)
    f["QueryLength"] = len(query)
    f["DoubleSlashInPath"] = 1 if "//" in path else 0
    f["NumSensitiveWords"] = sum(w in url.lower() for w in sensitive)
    f["EmbeddedBrandName"] = 1 if any(b in hostname for b in brands) else 0
    # HTML-based features — default 0 (not available from URL alone)
    f["PctExtHyperlinks"] = 0
    f["PctExtResourceUrls"] = 0
    f["ExtFavicon"] = 0
    f["InsecureForms"] = 0
    f["RelativeFormAction"] = 0
    f["ExtFormAction"] = 0
    f["AbnormalFormAction"] = 0
    f["PctNullSelfRedirectHyperlinks"] = 0
    f["FrequentDomainNameMismatch"] = 0
    f["FakeLinkInStatusBar"] = 0
    f["RightClickDisabled"] = 0
    f["PopUpWindow"] = 0
    f["SubmitInfoToEmail"] = 1 if "mailto:" in url else 0
    f["IframeOrFrame"] = 0
    f["MissingTitle"] = 0
    f["ImagesOnlyInForm"] = 0
    f["SubdomainLevelRT"] = f["SubdomainLevel"]
    f["UrlLengthRT"] = 1 if len(url) > 75 else 0
    f["PctExtResourceUrlsRT"] = 0
    f["AbnormalExtFormActionR"] = 0
    f["ExtMetaScriptLinkRT"] = 0
    f["PctExtNullSelfRedirectHyperlinksRT"] = 0
    return f
