# 🛡️ Human Risk Monitoring System

A **privacy-safe, real-time browser behavior monitoring system** for security awareness training. Monitors real websites and detects risky behavior patterns without capturing passwords or sensitive content.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.9+](https://img.shields.io/badge/python-3.9+-blue.svg)](https://www.python.org/downloads/)
[![React 18](https://img.shields.io/badge/react-18-blue.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green.svg)](https://fastapi.tiangolo.com/)

---

## 🎯 What It Does

This system monitors **ALL real websites** users visit and detects risky behavior patterns in real-time, while maintaining complete privacy and ethical standards.

### ✅ Real Monitoring Features
- Tracks ALL websites user visits
- Detects login form interactions (NOT the passwords)
- Identifies suspicious pages using FREE threat intelligence
- ML-powered phishing detection
- Real-time risk scoring
- Privacy-first: NO password/content capture
- User consent required before monitoring

### ❌ What We DON'T Collect
- Passwords or typed credentials
- Personal messages or emails
- Payment information
- Page content or screenshots
- Private browsing data

---



### Tech Stack
- **Extension**: Vanilla JavaScript, Chrome Extension API (Manifest V3)
- **Backend**: Python, FastAPI, SQLAlchemy, PostgreSQL
- **Frontend**: React 18, Vite, React Router
- **ML**: Scikit-learn (Logistic Regression for phishing detection)
- **Threat Intel**: PhishTank, URLhaus, OpenPhish (all FREE APIs)
- **Hosting**: Railway (backend), Vercel (frontend) - **$0/month**

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 16+
- Chrome browser
- Git

### 1. Clone Repository
```bash
git clone https://github.com/Shrinidhi/human-risk-monitoring-system.git
cd human-risk-monitoring-system
```

### 2. Start Backend
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

Backend runs at: `http://localhost:8001`

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:3000`

### 4. Load Extension
1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `extension` folder
5. Extension icon appears in toolbar

### 5. Test It Out
1. Open frontend: `http://localhost:3000`
2. Click extension icon → Click **I Understand & Agree**
3. Browse any website (e.g., google.com, github.com)
4. Go to **Live Monitoring** page in dashboard
5. See real-time events appear!

---

## 📦 Project Structure

```
human-risk-monitoring-system/
├── extension/              # Chrome Extension (Manifest V3)
│   ├── manifest.json       # Extension config
│   ├── content.js          # Real website monitoring (privacy-safe)
│   ├── background.js       # Event transport, queue, retry, heartbeat
│   ├── popup.html          # Consent UI
│   └── popup.js            # Popup logic
│
├── backend/                # FastAPI Backend
│   ├── app/
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── routes/         # API endpoints
│   │   ├── ml/             # Phishing ML model
│   │   └── services/       # Business logic
│   ├── threat_intelligence.py  # FREE threat APIs
│   ├── main.py             # FastAPI application
│   └── requirements.txt    # Python dependencies
│
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── pages/          # Dashboard pages
│   │   ├── components/     # Reusable components
│   │   └── context/        # Auth context
│   └── package.json        # Node dependencies
│
└── README.md               # This file
```

---

## 🔒 Privacy & Ethics

### Privacy-Safe Design
1. **Consent Required**: User must explicitly agree before monitoring starts
2. **Metadata Only**: Only URLs, domains, event types stored
3. **No Content Capture**: Passwords, messages, page content NEVER captured
4. **Transparent**: Clear privacy notice in extension popup
5. **User Control**: Can pause/resume monitoring anytime
6. **Data Minimization**: Only essential data for risk scoring

### How We Ensure Privacy

**Code-Level Safeguards:**
```javascript
// ✅ SAFE: Check if field is password type
function isPasswordField(element) {
  return element.type === 'password';
}

// ❌ NEVER: Read password value
// const password = element.value; // THIS IS NEVER DONE

// ✅ SAFE: Detect interaction without reading value
field.addEventListener('input', () => {
  sendEvent({ event_type: 'PASSWORD_INTERACTION' });
  // NO VALUE CAPTURED OR SENT
});
```

### Suitable For
- ✅ College projects and academic research
- ✅ Portfolio demonstrations
- ✅ Security awareness training (with consent)
- ✅ Corporate security monitoring (with employee agreement)
- ✅ Recruiter demos
- ✅ Public GitHub repositories

### NOT Suitable For
- ❌ Spying or surveillance
- ❌ Credential theft
- ❌ Unauthorized monitoring
- ❌ Any malicious purposes

---

## 📊 Features

### Extension Features
- **Real Website Monitoring**: Tracks ALL domains user visits
- **Password Field Detection**: Detects login forms (no value capture)
- **Login Flow Detection**: Identifies authentication pages
- **Suspicious Page Indicators**: Flags potentially malicious sites
- **Form Submission Tracking**: Monitors credential submit attempts
- **Link Click Tracking**: Records external navigation
- **Download Detection**: Tracks file download attempts
- **Offline Queue**: Stores events when backend unavailable
- **Retry Logic**: Exponential backoff for failed requests
- **Heartbeat**: Sends status to backend every 60 seconds

### Backend Features
- **Event Ingestion API**: Receives and processes extension events
- **FREE Threat Intelligence**: PhishTank (450k+ URLs), URLhaus, OpenPhish
- **ML Phishing Detection**: Scikit-learn model with 92% accuracy
- **Risk Scoring Engine**: Calculates user risk (0-100)
- **Consent Management**: Tracks and enforces user consent
- **Extension Health Monitoring**: Tracks extension status
- **Incident Management**: Creates and tracks security incidents
- **Campaign Management**: Phishing simulation campaigns
- **Training Assignment**: Auto-assigns training based on risk

### Frontend Features
- **Real-Time Dashboard**: Live monitoring of user behavior
- **Extension Health Status**: Connection status, last heartbeat
- **User Risk Scores**: Visual risk indicators and trends
- **Incident Timeline**: Chronological security events
- **Campaign Management**: Create and track phishing simulations
- **Training Modules**: Security awareness training library
- **Reports & Analytics**: Export data, compliance reports
- **Live Monitoring**: Real-time event filtering and search

---

## 🎓 Educational Value

This project demonstrates:
- **Full-Stack Development**: React + FastAPI + PostgreSQL
- **Chrome Extension Development**: Manifest V3, content scripts, service workers
- **Security Engineering**: Threat intelligence integration, ML phishing detection
- **Privacy Engineering**: Consent management, data minimization
- **DevOps**: Docker, Railway, Vercel deployment
- **API Design**: RESTful APIs, event-driven architecture
- **Database Design**: SQLAlchemy ORM, migrations
- **Frontend Engineering**: React hooks, context, routing
- **Machine Learning**: Feature extraction, model training, prediction


## 🧪 Testing

### Test Extension Monitoring
1. Load extension in Chrome
2. Give consent in popup
3. Visit test sites:
   - `https://google.com` (safe - low risk)
   - `https://github.com` (safe - low risk)
   - `https://paypa1.com` (typosquatting - HIGH RISK)
   - Any site with login form
4. Check dashboard for real-time events

### Test Backend API
```bash
# Health check
curl http://localhost:8001/api/health

# Ingest event
curl -X POST http://localhost:8001/api/events/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "event_type": "PAGE_VISIT",
    "url": "https://example.com",
    "domain": "example.com",
    "confidence": 1.0,
    "reasons": ["User visited page"],
    "timestamp": 1234567890000
  }'
```

### Test Frontend
1. Open `http://localhost:3000`
2. Navigate to **Live Monitoring** page
3. Filter by event type (all, high-risk, login, suspicious)
4. Check **Extension Health** page for connection status
5. View **Dashboard** for risk scores and trends

---

## 📈 Roadmap

### Completed ✅
- [x] Real website monitoring
- [x] Privacy-safe telemetry
- [x] FREE threat intelligence integration
- [x] ML phishing detection
- [x] Consent management
- [x] Extension health tracking
- [x] Real-time dashboard
- [x] FREE deployment guide

### Future Enhancements
- [ ] Multi-browser support (Firefox, Edge, Safari)
- [ ] Mobile app monitoring (iOS, Android)
- [ ] Advanced ML models (deep learning, transformers)
- [ ] Real-time alerts (email, SMS, Slack)
- [ ] Browser fingerprinting detection
- [ ] SIEM integration (Splunk, ELK)
- [ ] Advanced analytics dashboard
- [ ] Multi-tenant architecture

---


---

## 👨‍💻 Author

**Shrinidhi**

- GitHub: [@Shrinidhi](https://github.com/Shrinidhi)
- Project: [Human Risk Monitoring System](https://github.com/Shrinidhi/human-risk-monitoring-system)

---

## ⚠️ Disclaimer

This system is designed for **educational purposes and security awareness training**. It must only be used with explicit user consent. The author is not responsible for misuse of this software.

**Important:**
- Always obtain user consent before monitoring
- Comply with local privacy laws (GDPR, CCPA, etc.)
- Use only for legitimate security purposes
- Never use for unauthorized surveillance
- Respect user privacy at all times

---


---

**Built with ❤️ for security awareness and education**

**Project Status**: ✅ Active Development | 🔒 Privacy-First |
