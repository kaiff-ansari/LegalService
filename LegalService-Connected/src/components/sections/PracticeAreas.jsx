import { PRACTICE_AREAS } from "../../data/constants";

export default function PracticeAreas() {
  return (
    <section id="practice" className="py-24 px-5">
      <div className="max-w-5xl mx-auto">

        <div className="text-center mb-14">
          <h2 className="font-serif text-4xl mb-3">Our Practice Areas</h2>
          <p className="text-gray-500">Comprehensive legal support across multiple disciplines.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRACTICE_AREAS.map((area) => (
            <div
              key={area.title}
              className="bg-white p-7 rounded-xl shadow-sm border-t-4 border-[#C9A24D] hover:shadow-lg hover:-translate-y-1 transition-all cursor-default"
            >
              <div className="text-3xl mb-4">{area.icon}</div>
              <h3 className="font-serif text-lg font-semibold mb-2">{area.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{area.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
