export default function DirectorModal({ director, onClose }) {
  if (!director) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white max-w-xl w-full rounded-2xl p-9 relative animate-[scaleUp_0.3s_ease]">
        <button
          onClick={onClose}
          className="absolute top-4 right-5 text-xl text-gray-400 hover:text-gray-700 transition-colors"
        >
          ×
        </button>

        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-3xl font-bold text-[#0B1C2D] mx-auto mb-4">
          {director.initials}
        </div>
        <h3 className="text-2xl font-serif text-[#0B1C2D] text-center mb-1">{director.name}</h3>
        <p className="text-center text-[#C9A24D] font-semibold text-sm mb-5">{director.role}</p>
        <p className="text-gray-600 text-sm leading-relaxed">{director.full}</p>
      </div>
    </div>
  );
}
