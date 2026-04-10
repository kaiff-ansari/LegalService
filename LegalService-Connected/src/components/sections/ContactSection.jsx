import { CONTACT_INFO } from "../../data/constants";

export default function ContactSection({ onBookConsultation }) {
  return (
    <section id="contact" className="py-24 px-5">
      <div className="max-w-2xl mx-auto text-center">

        <h2 className="font-serif text-4xl mb-4">Get In Touch</h2>
        <p className="text-gray-500 mb-8">
          Need legal assistance? Our team is available 24/7 to help you navigate your case.
        </p>

        <div className="grid sm:grid-cols-3 gap-6 text-left mb-10">
          {CONTACT_INFO.map((item) => (
            <div
              key={item.label}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"
            >
              <p className="text-2xl mb-2">{item.icon}</p>
              <p className="font-semibold text-xs uppercase tracking-wide text-gray-400 mb-1">
                {item.label}
              </p>

              {/* FIX APPLIED HERE */}
              <p className="text-sm text-[#0B1C2D] break-all leading-relaxed">
                {item.val}
              </p>

            </div>
          ))}
        </div>

        <button
          onClick={onBookConsultation}
          className="inline-block bg-[#C9A24D] text-[#0B1C2D] px-9 py-4 rounded-md font-semibold hover:bg-[#B8963E] transition-colors shadow-lg"
        >
          Book a Consultation
        </button>

      </div>
    </section>
  );
}