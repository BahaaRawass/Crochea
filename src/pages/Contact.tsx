import { useState, type FormEvent } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function Contact() {
  useDocumentTitle("Contact Us");
  const [inquiry, setInquiry] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  function prepareInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setInquiry([
      `From: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      data.get("phone") && `Phone: ${data.get("phone")}`,
      data.get("organization") && `Organization: ${data.get("organization")}`,
    ].filter(Boolean).join("\n") + "\n\n" + data.get("message"));
    setCopyStatus("");
  }

  async function copyInquiry() {
    try {
      await navigator.clipboard.writeText(inquiry);
      setCopyStatus("Message copied.");
    } catch {
      setCopyStatus("Select and copy the message above.");
    }
  }

  return (
    <section className="contact-page" aria-labelledby="contact-heading">
      <div className="contact-page__body">
        <div className="contact-photos">
          <img src="/images/contact/floral-crochet.webp" alt="Pastel floral granny squares joined in cream crochet" />
          <img src="/images/contact/crochet-scarves.webp" alt="Pink and lavender crocheted scarves with bright flower motifs" />
        </div>
        <div className="contact-card">
          <h1 id="contact-heading">Contact Us</h1>
          <form hidden={Boolean(inquiry)} onSubmit={prepareInquiry}>
            <label>Full Name
              <input name="name" autoComplete="name" placeholder="Enter your full name" required />
            </label>
            <label>Email address
              <input type="email" name="email" autoComplete="email" placeholder="Enter your email address" required />
            </label>
            <label>Phone Number
              <input type="tel" name="phone" autoComplete="tel" placeholder="Enter your phone number" />
            </label>
            <label>Organization
              <input name="organization" autoComplete="organization" placeholder="Enter your organization" />
            </label>
            <label className="contact-card__message">Message
              <textarea name="message" placeholder="Enter your text here" required />
            </label>
            <button className="contact-card__submit" type="submit">Submit</button>
          </form>
          {inquiry && (
            <div className="contact-card__handoff">
              <p role="status">Your message is ready. Copy it and send it to Crochea on Instagram.</p>
              <textarea aria-label="Prepared message" value={inquiry} readOnly />
              <div>
                <button type="button" onClick={copyInquiry}>Copy message</button>
                <a href="https://www.instagram.com/crocheaa_/" target="_blank" rel="noreferrer">Open Instagram</a>
                <button type="button" onClick={() => setInquiry("")}>Edit message</button>
              </div>
              <p role="status">{copyStatus}</p>
            </div>
          )}
        </div>
      </div>
      <img className="contact-page__wave" src="/images/contact/wave.svg" alt="" />
    </section>
  );
}
