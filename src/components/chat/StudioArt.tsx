export function Sparkles() {
  return (
    <svg aria-hidden="true" width="36" height="42" viewBox="0 0 36 42" fill="currentColor">
      <path d="M14 10Q16 24 28 26Q16 28 14 42Q12 28 0 26Q12 24 14 10M28 0Q29 8 36 9Q29 10 28 18Q27 10 20 9Q27 8 28 0" />
    </svg>
  );
}

export function Yarn() {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="3.7" strokeLinecap="round">
      <circle cx="40" cy="40" r="31" fill="#fff0f4" />
      <path d="M11 30Q46 21 64 59M10 39Q41 29 57 65M11 47Q35 39 49 69M15 56Q32 49 39 71M29 66Q26 63 21 62M18 28Q20 20 34 10M29 28Q33 18 49 11M39 31Q44 21 58 16M48 37Q52 26 64 21M55 43Q62 33 69 30M62 53Q66 43 71 42" />
    </svg>
  );
}

const ideas = [
  { name: "Daisy bucket hat", image: "shop/products/beige-daisy-hat", prompt: "A sunny yellow bucket hat with white daisies, please!" },
  { name: "Blush bunny", image: "products/bunny-plushie", prompt: "I’d love a pink bunny with long floppy ears." },
  { name: "Cherry halter top", image: "shop/products/cherry-crochet-top", prompt: "Show me a cream crochet top with cherries." },
];

export function Inspiration({ onPick }: { onPick: (idea: string) => void }) {
  return (
    <div className="chat-empty">
      <Yarn />
      <h2>What shall we crochet?</h2>
      <p>Tell me what you have in mind, or pick an idea to get started.</p>
      <div className="chat-ideas">
        {ideas.map(({ name, image, prompt }) => (
          <button key={name} type="button" onClick={() => onPick(prompt)}>
            <img src={`/images/${image}.webp`} alt="" />
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
