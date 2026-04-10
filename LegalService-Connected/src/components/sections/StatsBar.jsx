import { STATS } from "../../data/constants";

export default function StatsBar() {
  return (
    <div className="max-w-5xl mx-4 md:mx-auto grid grid-cols-2 md:grid-cols-4 bg-white rounded-xl shadow-2xl -mt-14 relative z-10 text-center divide-x divide-gray-100">
      {STATS.map((stat) => (
        <div key={stat.label} className="py-8 px-4">
          <p className="text-3xl font-serif font-bold text-[#C9A24D]">{stat.value}</p>
          <p className="text-sm text-gray-500 mt-1 font-medium">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
