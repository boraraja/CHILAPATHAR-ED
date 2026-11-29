"""Streamlit entry point for the Chilapathar ED tabbed dashboard.

The original Flask dashboard UI is reused from index.html. All data is fetched
in Python by backend.py and embedded into the HTML component, so the page works
from any browser that can reach the Streamlit server (including Android).
"""

from __future__ import annotations

import json
from pathlib import Path

import streamlit as st

import backend

HERE = Path(__file__).resolve().parent

st.set_page_config(
    page_title="Chilapathar ED — Streamlit Dashboard",
    page_icon="ED",
    layout="wide",
    initial_sidebar_state="expanded",
)


@st.cache_data(show_spinner="Loading dashboard data from Google Drive…", ttl=15 * 60)
def get_data():
    """Build the dashboard payload, falling back to a local cached snapshot."""
    try:
        return backend.build_data(force=False)
    except Exception as exc:
        cached = HERE / "cache" / "dashboard_data.json"
        if cached.exists():
            data = json.loads(cached.read_text(encoding="utf-8"))
            data["_streamlit_notice"] = f"Using cached snapshot: {exc}"
            return data
        raise


def embedded_html(data) -> str:
    """Inject the payload and a small fetch shim into the existing dashboard UI."""
    html = (HERE / "index.html").read_text(encoding="utf-8")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    payload = payload.replace("</", "<\\/")  # prevent closing the script tag

    shim = """<script>
window.__EMBEDDED_DATA__ = __PAYLOAD__;
(function () {
  // srcdoc iframes cannot rewrite their URL; make setTab() harmless there.
  try {
    const replace = history.replaceState.bind(history);
    history.replaceState = function () {
      try { return replace.apply(history, arguments); } catch (e) { return null; }
    };
  } catch (e) {}

  const realFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (url, options) {
    const s = String(url || '');
    if (s.indexOf('/api/data') === 0) {
      return Promise.resolve({
        status: 200, ok: true,
        json: async () => window.__EMBEDDED_DATA__,
        text: async () => JSON.stringify(window.__EMBEDDED_DATA__)
      });
    }
    if (s.indexOf('/api/refresh') === 0 || s.indexOf('/api/health') === 0) {
      return Promise.resolve({
        status: 200, ok: true,
        json: async () => ({ok: true}),
        text: async () => '{}'
      });
    }
    return realFetch ? realFetch(url, options) : Promise.reject(new Error('fetch unavailable'));
  };
})();
</script>
<style>#refreshBtn{display:none!important}</style>
""".replace("__PAYLOAD__", payload)

    return html.replace("</head>", shim + "</head>", 1)


st.sidebar.title("Dashboard")
height = st.sidebar.slider("Panel height", 800, 2600, 1500, 100)

if st.sidebar.button("↻ Refresh data", use_container_width=True):
    with st.spinner("Rebuilding dashboard data…"):
        try:
            backend.build_data(force=True)
            st.cache_data.clear()
            st.rerun()
        except Exception as exc:
            st.error(f"Refresh failed: {exc}")

try:
    data = get_data()
except Exception as exc:
    st.error(
        "Unable to load dashboard data. Check that Google Drive is reachable "
        "and that this folder can create its `cache` directory."
    )
    st.exception(exc)
    st.stop()

notice = data.get("_streamlit_notice")
if notice:
    st.warning(notice)

generated = data.get("generated_at")
st.caption("Data generated: " + (generated if generated else "unknown"))

st.components.v1.html(embedded_html(data), height=height, scrolling=True)
