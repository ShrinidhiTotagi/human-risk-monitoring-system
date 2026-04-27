from typing import Optional

RISK_MAP = {
    "CREDENTIAL_SUBMIT":    50,
    "COOKIE_HARVEST":       20,
    "SUSPICIOUS_NETWORK":   15,
    "LOGIN_FLOW_DETECTED":  12,
    "CLIPBOARD_COPY":       10,
    "DOWNLOAD_ATTEMPT":     10,
    "TRACKER_DETECTED":      5,
    "PASSWORD_INTERACTION":  4,
    "PASSWORD_FIELD_FOCUS":  3,
    "LINK_CLICK":            0,
    "PAGE_VISIT":            0,
}

PHISHING_KEYWORDS = [
    "paypa1", "micros0ft", "amaz0n", "g00gle", "faceb00k", "app1e",
    "secure-verify", "account-confirm", "login-verify", "verify-account",
    "update-billing", "suspended-account", "otp-verify",
    "password-reset-portal", "it-portal-reset", "chase-secure-otp",
    "company-support.net", "bank-verify",
]

def get_risk_band(score: int) -> dict:
    if score < 20:
        return {"band": "Low",      "color": "#00ff9f", "icon": "🟢"}
    if score < 40:
        return {"band": "Guarded",  "color": "#60a5fa", "icon": "🔵"}
    if score < 60:
        return {"band": "Elevated", "color": "#f59e0b", "icon": "🟡"}
    if score < 80:
        return {"band": "High",     "color": "#fb923c", "icon": "🟠"}
    return     {"band": "Critical", "color": "#ef4444", "icon": "🔴"}

def explain_score(score: int, reasons: list[str]) -> str:
    band = get_risk_band(score)["band"]
    if not reasons:
        return f"{band} risk. No specific indicators recorded."
    reason_text = "; ".join(reasons[:3])
    return f"{band} risk. Key indicators: {reason_text}."

def calculate_event_risk(event: str, url: str, details: Optional[dict], ml_prediction: int) -> tuple[int, list[str]]:
    risk = 0
    reasons = []

    # ML phishing prediction
    if ml_prediction == 1:
        risk += 40
        reasons.append("ML model flagged URL as phishing")
    elif url:
        risk += 1

    # Base event risk
    base = RISK_MAP.get(event, 0)
    risk += base
    if base > 0:
        reasons.append(f"{event.lower().replace('_', ' ')} detected")

    # Confidence multiplier
    if details and event in ("CREDENTIAL_SUBMIT", "LOGIN_FLOW_DETECTED", "PASSWORD_INTERACTION"):
        confidence = details.get("confidence", "high")
        if confidence == "medium" and event == "CREDENTIAL_SUBMIT":
            risk = max(1, risk - 15)
        elif confidence == "low":
            risk = max(1, risk // 3)

    if not details:
        return risk, reasons

    # Sensitive cookies
    cookies = details.get("cookies", [])
    sensitive_kw = ["session", "auth", "token", "jwt", "login", "user", "account", "sid", "csrf"]
    if any(any(s in c.lower() for s in sensitive_kw) for c in cookies):
        risk += 10
        reasons.append("sensitive session cookies present")
    if details.get("sensitive_cookie_count", 0) > 3:
        risk += 5

    # Trackers
    tracker_count = details.get("tracker_count", 0)
    if tracker_count > 0:
        risk += min(tracker_count * 3, 15)
        reasons.append(f"{tracker_count} tracking scripts detected")

    # Phishing URL flag from extension
    if details.get("is_phishing_url"):
        risk += 30
        reasons.append("URL matches phishing pattern")

    # Suspicious page flags
    flags = details.get("flags", [])
    if flags:
        risk += min(len(flags) * 5, 20)
        reasons.append(f"suspicious page signals: {', '.join(flags[:2])}")

    # Password field on external site
    if details.get("password_field_focused") and url and "localhost" not in url:
        risk += 5

    return risk, reasons
