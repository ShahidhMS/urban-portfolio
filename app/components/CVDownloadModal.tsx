"use client";

import React, { useState } from "react";
import Dialog from "./Dialog";
import { getAssetPath } from "../utils/assetPath";

interface CVDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CVDownloadModal({ isOpen, onClose }: CVDownloadModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState("");
  const [error, setError] = useState("");

  const sendDownloadNotification = async (viewerName: string, viewerEmail: string, viewerOrg: string) => {
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "20182cff-c06c-4818-9094-ec5e796c45f2";
    try {
      await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: viewerName,
          email: viewerEmail !== "N/A" ? viewerEmail : "no-reply@web3forms.com",
          message: `CV Download Event Details:\n• Name: ${viewerName}\n• Organization: ${viewerOrg}\n• Email: ${viewerEmail}`,
          subject: `🚨 CV Download Alert: ${viewerName} (${viewerOrg})`,
          from_name: "Shahidh Saliheen Portfolio Alerts"
        })
      });
    } catch (e) {
      console.error("Failed to send CV download email alert", e);
    }
  };

  const logDownload = (viewerName: string, viewerEmail: string, viewerOrg: string) => {
    // Send background email notification
    sendDownloadNotification(viewerName, viewerEmail, viewerOrg);

    try {
      const historyStr = localStorage.getItem("cv_download_history") || "[]";
      const history = JSON.parse(historyStr);

      const logEntry = {
        id: Math.random().toString(36).substring(2, 9),
        name: viewerName || "Anonymous Recruiter",
        email: viewerEmail || "N/A",
        org: viewerOrg || "Unknown Org / Direct Visit",
        timestamp: new Date().toLocaleString(),
        browser: typeof navigator !== "undefined" ? navigator.userAgent.split(" ")[0] : "Unknown"
      };

      history.unshift(logEntry); // Add to the top
      localStorage.setItem("cv_download_history", JSON.stringify(history));

      // Trigger a custom event to notify DashboardStats to reload
      window.dispatchEvent(new CustomEvent("cv-download-logged"));
    } catch (e) {
      console.error("Failed to log download", e);
    }

    // Open PDF in a new tab
    window.open(getAssetPath("/cv.pdf"), "_blank");
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !org.trim()) {
      setError("Please fill in all three, or choose Skip and download.");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    logDownload(name, email, org);
  };

  const field = (id: string, label: string, value: string, set: (v: string) => void, auto: string, type = "text") => (
    <label>{label}
      <input id={id} type={type} autoComplete={auto} value={value} onChange={(e) => { set(e.target.value); setError(""); }} />
    </label>
  );

  return (
    <Dialog open={isOpen} onClose={onClose} label="Download my CV">
      <form className="dlg-pad cv-form" onSubmit={handleSubmit} noValidate>
        <h3 className="dlg-title">Download my CV</h3>
        <p>Tell me who is reading. Your details come to me by email, so I know who to follow up with.</p>
        {field("modal-name", "Your name", name, setName, "name")}
        {field("modal-org", "Organisation", org, setOrg, "organization")}
        {field("modal-email", "Email", email, setEmail, "email", "email")}
        {error && <p className="form-note error" role="alert">{error}</p>}
        <div className="pd-links">
          <button type="submit" className="btn btn-solid">Download CV</button>
          <button type="button" className="btn btn-line" onClick={() => logDownload("Anonymous visitor", "N/A", "Not given")}>Skip and download</button>
        </div>
      </form>
    </Dialog>
  );
}
