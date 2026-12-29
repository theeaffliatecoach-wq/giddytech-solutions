"use client";

import { useEffect, useState } from "react";

export default function MotionExperienceNote() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  return (
    <section className="motion-promo wrap" aria-labelledby="motion-promo-title">
      <div className="motion-promo-copy">
        <p className="eyebrow">DESIGNED TO FEEL ALIVE</p>
        <h2 id="motion-promo-title">A website can do more than <em>look good.</em></h2>
        <p>Thoughtful motion, responsive interactions and polished transitions can make a digital experience feel more engaging. If you want a website with this kind of detail, let’s build one around your brand.</p>
        <a className="primary" href="#contact">Discuss an interactive website ↗</a>
      </div>
      {reducedMotion && (
        <aside className="motion-help" aria-labelledby="motion-help-title">
          <p className="motion-help-label">MOTION SETTINGS</p>
          <h3 id="motion-help-title">Not seeing the animations?</h3>
          <p>Your device may have reduced-motion enabled. You can keep that setting, or switch it off if you would like to experience the full visual effects.</p>
          <details>
            <summary>How to enable animations on my device</summary>
            <ul>
              <li><strong>Windows:</strong> Settings → Accessibility → Visual effects → turn on <em>Animation effects</em>.</li>
              <li><strong>iPhone / iPad:</strong> Settings → Accessibility → Motion → turn off <em>Reduce Motion</em>.</li>
              <li><strong>Android:</strong> Settings → Accessibility → turn off <em>Remove animations</em> (the wording may vary by device).</li>
              <li><strong>Mac:</strong> System Settings → Accessibility → Display → turn off <em>Reduce motion</em>.</li>
            </ul>
            <p>After changing the setting, refresh this page. You can leave reduced motion enabled and continue using the website normally.</p>
          </details>
        </aside>
      )}
    </section>
  );
}
