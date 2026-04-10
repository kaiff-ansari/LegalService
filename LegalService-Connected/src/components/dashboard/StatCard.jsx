const COLOR_MAP = {
  blue:   { bg: "bg-blue-50",   text: "text-blue-500" },
  gold:   { bg: "bg-yellow-50", text: "text-yellow-600" },
  green:  { bg: "bg-green-50",  text: "text-green-600" },
  red:    { bg: "bg-red-50",    text: "text-red-500" },
  purple: { bg: "bg-purple-50", text: "text-purple-500" },
};

export default function StatCard({ icon, label, value, sub, color = "gold" }) {
  const { bg, text } = COLOR_MAP[color] || COLOR_MAP.gold;
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">{label}</p>
        <p className="text-3xl font-bold text-[#0f172a] mt-1">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${bg} ${text}`}>
        {icon}
      </div>
    </div>
  );
}
