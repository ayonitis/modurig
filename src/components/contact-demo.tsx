"use client";

import { useRef, useState } from "react";

export function ContactDemo() {
  const message = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState("");
  return <form className="support-form support-panel" action="#contact-feedback" onSubmit={(event) => {
    event.preventDefault();
    if ((message.current?.value.trim().length ?? 0) < 10) {
      setStatus("Enter at least 10 characters in the demo message.");
      message.current?.focus();
      return;
    }
    setStatus("Demo message validated. No message was sent or stored.");
  }}>
    <label>Topic<select required defaultValue=""><option value="" disabled>Choose a topic</option><option>Catalogue or prices</option><option>PC Builder</option><option>Retailer information</option><option>Other feedback</option></select></label>
    <label>Demo message<textarea ref={message} required minLength={10} maxLength={1200} rows={5} aria-describedby="contact-feedback" onInput={() => setStatus("")} /></label>
    <button type="submit" className="button button-primary">Check demo message</button>
    <p id="contact-feedback" role="status">{status}</p>
  </form>;
}
