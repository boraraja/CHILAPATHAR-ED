# Chilapathar ED — Streamlit Dashboard

A standalone Streamlit version of the tabbed dashboard. This folder is self-contained:
it does not need the Flask dashboard on port 8766.

## Files

- `streamlit_app.py` — Streamlit entry point
- `backend.py` — Drive/Sheet discovery and parsing (Flask removed)
- `index.html` — the existing dashboard UI, embedded with data injected
- `requirements.txt` — Python dependencies
- `cache/` — created automatically on first run

## Run locally

```bat
pip install -r requirements.txt
streamlit run streamlit_app.py
```

Open the URL Streamlit prints (normally `http://localhost:8501`).

To allow access from another device on the same network:

```bat
streamlit run streamlit_app.py --server.address 0.0.0.0
```

Then open `http://<this-computer-ip>:8501` from the other device.

## Run from anywhere / Android

Deploy this folder to Streamlit Cloud:

1. Push this folder as a GitHub repository.
2. In Streamlit Cloud, create a new app.
3. Set **Main file** to `streamlit_app.py`.
4. Deploy. Open the generated public URL on any device, including Android.

No port forwarding is needed. The app reads the public Google Drive folders and
Google Sheet directly; first load may take a few minutes while sources are
downloaded and cached.

## Behaviour

- Four tabs: Daily, Revenue, Billing, Outstanding.
- Daily has independent ED and NLEC date checkbox dropdowns; latest date is selected by default.
- NLEC falls back to the latest date when no dates are checked.
- The **↩ Current Date** button resets both selectors to the latest available date.
- Admin password `40007735` reveals sources, formulas, and the Sources & References table.
- The sidebar **↻ Refresh data** button rebuilds the payload from source. Data is cached for 15 minutes.

The UI is embedded in a scrollable Streamlit component; use the sidebar slider to adjust its height.
