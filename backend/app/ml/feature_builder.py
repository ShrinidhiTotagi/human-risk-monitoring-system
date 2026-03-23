import re
from urllib.parse import urlparse

def build_features(url):
    parsed = urlparse(url)

    features = {}

    features["NumDots"] = url.count(".")
    features["SubdomainLevel"] = len(parsed.hostname.split(".")) - 2 if parsed.hostname else 0
    features["PathLevel"] = parsed.path.count("/")
    features["UrlLength"] = len(url)
    features["NumDash"] = url.count("-")
    features["AtSymbol"] = 1 if "@" in url else 0
    features["NumUnderscore"] = url.count("_")
    features["NumPercent"] = url.count("%")
    features["NumQueryComponents"] = url.count("&")
    features["NumHash"] = url.count("#")
    features["NumNumericChars"] = sum(c.isdigit() for c in url)

    features["NoHttps"] = 0 if url.startswith("https") else 1

    features["IpAddress"] = 1 if re.search(r"\d+\.\d+\.\d+\.\d+", url) else 0

    features["HostnameLength"] = len(parsed.hostname) if parsed.hostname else 0
    features["PathLength"] = len(parsed.path)
    features["QueryLength"] = len(parsed.query)

    features["NumSensitiveWords"] = sum(
        word in url.lower() for word in ["login", "verify", "secure", "bank"]
    )

    return features