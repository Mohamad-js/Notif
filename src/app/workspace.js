"use client";

import { useEffect, useState } from "react";
import { dailyReminders } from "./reminders";

function Mark() {
   return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 21h18l-2.4-3.2V13a6.6 6.6 0 0 0-13.2 0v4.8L7 21Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/><path d="M13 24a3.2 3.2 0 0 0 6 0M16 4v2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>;
}

async function showNotice(title, body) {
   if (!("Notification" in window) || Notification.permission !== "granted") {
      throw new Error("Enable notification permission first.");
   }
   if (!window.isSecureContext || !("serviceWorker" in navigator)) {
      throw new Error("Open the app over HTTPS in a supported browser.");
   }
   let timeout;
   try {
      const registration = await Promise.race([
         navigator.serviceWorker.ready,
         new Promise((_, reject) => {
            timeout = setTimeout(() => reject(new Error("The app worker did not start. Reload the app and try again.")), 10000);
         }),
      ]);
      const tag = "signal-" + Date.now();
      await registration.showNotification(title, { body, tag });
      if (typeof registration.getNotifications !== "function") return "unavailable";
      try {
         const notifications = await registration.getNotifications({ tag });
         return notifications.length > 0 ? "registered" : "missing";
      } catch {
         return "unavailable";
      }
   } finally {
      clearTimeout(timeout);
   }
}

export default function Workspace() {
   const [installEvent, setInstallEvent] = useState(null);
   const [installed, setInstalled] = useState(false);
   const [ios, setIos] = useState(false);
   const [help, setHelp] = useState(false);
   const [permission, setPermission] = useState("unknown");
   const [supported, setSupported] = useState(false);
   const [title, setTitle] = useState("A quick update");
   const [body, setBody] = useState("");
   const [status, setStatus] = useState("");
   const [sending, setSending] = useState(false);
   const [origin, setOrigin] = useState("");

   useEffect(() => {
      const initialize = setTimeout(() => {
         setOrigin(window.location.origin);
         const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
         setInstalled(standalone);
         setIos(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
         const available = "Notification" in window && "serviceWorker" in navigator && window.isSecureContext;
         setSupported(available);
         if (available) setPermission(Notification.permission);
         if ("serviceWorker" in navigator && window.isSecureContext) {
            navigator.serviceWorker.register("/sw.js").catch(() => setStatus("Could not register the app worker."));
         }
      }, 0);
      const onPrompt = event => { event.preventDefault(); setInstallEvent(event); };
      const onInstalled = () => { setInstalled(true); setInstallEvent(null); };
      window.addEventListener("beforeinstallprompt", onPrompt);
      window.addEventListener("appinstalled", onInstalled);
      return () => {
         clearTimeout(initialize);
         window.removeEventListener("beforeinstallprompt", onPrompt);
         window.removeEventListener("appinstalled", onInstalled);
      };
   }, []);

   useEffect(() => {
      const refresh = () => {
         if ("Notification" in window) setPermission(Notification.permission);
      };
      let permissionStatus;
      let disposed = false;
      if (navigator.permissions?.query) {
         navigator.permissions.query({ name: "notifications" }).then(result => {
            if (disposed) return;
            permissionStatus = result;
            result.addEventListener("change", refresh);
            refresh();
         }).catch(() => {});
      }
      window.addEventListener("focus", refresh);
      document.addEventListener("visibilitychange", refresh);
      return () => {
         disposed = true;
         permissionStatus?.removeEventListener("change", refresh);
         window.removeEventListener("focus", refresh);
         document.removeEventListener("visibilitychange", refresh);
      };
   }, []);
   useEffect(() => {
      if (permission !== "granted") return;
      const tick = () => {
         const now = new Date();
         const time = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
         const day = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
         for (const reminder of dailyReminders) {
            const key = "signal-reminder-" + reminder.id;
            if (reminder.time === time && localStorage.getItem(key) !== day) {
               localStorage.setItem(key, day);
               showNotice(reminder.title, reminder.body).catch(() => setStatus("A reminder could not be displayed."));
            }
         }
      };
      tick();
      const timer = setInterval(tick, 15000);
      return () => clearInterval(timer);
   }, [permission]);

   async function install() {
      if (!installEvent) { setHelp(true); return; }
      await installEvent.prompt();
      setInstallEvent(null);
   }

   async function enable() {
      try {
         const result = await Notification.requestPermission();
         setPermission(result);
         setStatus(result === "granted" ? "Notifications enabled on this device." : "Notification permission was not granted.");
      } catch { setStatus("Notifications are unavailable in this browser."); }
   }

   async function send(event) {
      event.preventDefault();
      setSending(true);
      setStatus("Requesting notification…");
      try {
         if ("Notification" in window) setPermission(Notification.permission);
         const result = await showNotice(title.trim(), body.trim());
         setStatus(result === "registered"
            ? "The browser lists this notification. Android display is not confirmed."
            : result === "missing"
               ? "The browser did not list the notification after requesting it."
               : "Notification requested. Browser registration could not be checked.");
      } catch (error) {
         if ("Notification" in window) setPermission(Notification.permission);
         setStatus("Could not show notification: " + (error.message || "Unknown error") + ". Check notification settings for this installed app and browser.");
      } finally { setSending(false); }
   }

   return <main className="shell">
      <header className="top"><div className="brand"><span className="mark"><Mark /></span><strong>Signal</strong></div><span className="toplabel">Notification workspace</span></header>
      <section className="intro"><div className="eyebrow"><span className="dot"/> WORKSPACE</div><h1>Notification center</h1><p>Manage your app installation and notification preferences.</p></section>
      {!installed && <section className="install"><div className="installIcon"><Mark /></div><div className="installText"><h2>Install Signal</h2><p>Add Signal to your home screen for quick access.</p></div><button className="light" onClick={install}>Install app <span aria-hidden="true">↗</span></button></section>}
      {help && !installed && <div className="help" role="status">{ios ? "On iPhone or iPad, open the browser’s Share menu, then choose Add to Home Screen." : "Open your browser menu and choose Install app or Add to Home screen, if available."}<button onClick={() => setHelp(false)}>Dismiss</button></div>}
      <div className="grid">
         <section className="card"><div className="cardhead"><span className="number">01</span><span className="pill">{permission === "granted" ? "Browser permission granted" : "Device settings"}</span></div>
            <h2>Notifications</h2><p>Allow notifications on this device to receive reminders while the workspace is open.</p>
            <button disabled={!supported || permission === "granted" || permission === "denied"} onClick={enable}>{permission === "granted" ? "Browser permission granted" : permission === "denied" ? "Permission blocked in browser" : "Enable notifications"}</button>
            {!supported && <small>Requires a supported browser and a secure connection.</small>}
            <div className="divider"/><h3>Send a test</h3><p>Display a notification on this device.</p>
            <form onSubmit={send}><label>Title<input value={title} maxLength={100} required onChange={e => setTitle(e.target.value)} /></label>
               <label>Message<textarea value={body} maxLength={500} required placeholder="Write a message…" onChange={e => setBody(e.target.value)} /></label>
               <button disabled={sending || permission !== "granted" || !title.trim() || !body.trim()}>{sending ? "Showing…" : "Show notification"}</button></form>
            <div className="status" role="status" aria-live="polite">{status}</div>
            <small>Current app address · {origin || "Loading…"}</small>
               </section>
         <section className="card"><div className="cardhead"><span className="number">02</span><span className="pill">Daily</span></div>
            <h2>Scheduled reminders</h2><p>Daily times are defined in <code>src/app/reminders.js</code> and use the device’s local time.</p>
            <div className="reminders">{dailyReminders.map(item => <div className="reminder" key={item.id}><span className="time">{item.time}</span><div><strong>{item.title}</strong><p>{item.body}</p></div></div>)}</div>
            <small>Keep the workspace open for these reminders to run. Browsers may delay background tabs.</small>
         </section>
      </div>
      <footer>Signal · Notification workspace</footer>
   </main>;
}
