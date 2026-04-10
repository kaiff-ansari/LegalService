import { DIRECTORS } from "../../data/constants";

export default function BoardOfDirectors({ onViewProfile }) {
  return (
    <section id="about" className="bg-gray-50 py-24 px-5">
      <div className="max-w-4xl mx-auto">

        <div className="text-center mb-14">
          <h2 className="font-serif text-4xl mb-3">Board of Directors</h2>
          <p className="text-gray-500">
            Meet the leadership guiding Jagatmitra Legal Services.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {DIRECTORS.map((director) => (
            <div
              key={director.id}
              className="bg-white rounded-2xl p-8 shadow-md border-t-4 border-[#C9A24D] text-center hover:shadow-xl transition-shadow"
            >
              <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center text-3xl font-bold text-[#0B1C2D] mx-auto mb-5">
                {director.initials}
              </div>

              <h3 className="font-serif text-xl font-semibold text-[#0B1C2D] mb-1">
                {director.name}
              </h3>

              <p className="text-[#C9A24D] font-semibold text-sm mb-4">
                {director.role}
              </p>

              <p className="text-sm text-gray-500 leading-relaxed mb-5">
                {director.bio}
              </p>

              
              <div className="flex justify-center gap-3 mb-5">
                {director.linkedin && (
                  <a
                    href={director.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#0077b5] text-white flex items-center justify-center text-sm font-bold hover:opacity-90 transition-opacity"
                  >
                    in
                  </a>
                )}
              </div>

              <button
                onClick={() => onViewProfile(director)}
                className="px-5 py-2.5 bg-[#0B1C2D] text-white text-sm rounded-lg hover:bg-[#132f57] transition-colors"
              >
                View Full Profile
              </button>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}