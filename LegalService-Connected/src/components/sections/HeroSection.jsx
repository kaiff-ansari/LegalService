export default function HeroSection({ onConsultClick }) {
  return (
    <section
      className="text-white px-5 py-32"
      style={{
        background: `linear-gradient(rgba(11,28,45,0.78), rgba(11,28,45,0.78)),
          url('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1600&q=80') center/cover no-repeat`,
      }}
    >
      <div className="max-w-5xl mx-auto animate-[fadeIn_0.8s_ease]">
        <p className="text-[#C9A24D] font-semibold tracking-widest text-sm uppercase mb-4">
          Supreme Court · High Court · District Courts
        </p>
        <h1 className="font-serif text-5xl md:text-6xl max-w-3xl leading-tight mb-5">
          Experienced &amp; Trusted Legal Solutions
        </h1>
        <h2 className="text-xl font-light text-amber-100 mb-4 max-w-2xl">
          Expertise with{" "}
          <strong className="text-white font-semibold">
            Supreme Court of India and High Court
          </strong>
        </h2>
        <p className="text-base text-amber-100/80 max-w-xl mb-10 leading-relaxed">
          Protecting your rights and interests with integrity, expertise, and
          unwavering dedication. Your justice is our priority.
        </p>
        <button
          onClick={onConsultClick}
          className="inline-block bg-[#C9A24D] text-[#0B1C2D] px-8 py-4 rounded-md font-semibold hover:bg-[#B8963E] hover:-translate-y-0.5 transition-all shadow-lg hover:shadow-xl"
        >
          Schedule a Consultation
        </button>
      </div>
    </section>
  );
}
