/** Questions and answers in the site's accordion (opened by the jQuery handler in ScriptHandler.tsx). */
export default function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="accordion-section">
      {items.map((f, i) => (
        <div key={f.question}>
          <div className="accordion-section-title" data-tab={`#accordion-a${i + 1}`} role="heading" aria-level={3}>{f.question}</div>
          <div className="accordion-section-content" id={`accordion-a${i + 1}`}>{f.answer}</div>
        </div>
      ))}
    </div>
  );
}
