import { FOOTER_LINKS } from "../../data/constants";

export default function Footer() {
  return (
    <footer className="bg-[#0d1b2a] text-gray-300 pt-14 pb-6 px-5">
      <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-5 gap-10">

        {/* Brand */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-[#C9A24D] flex items-center justify-center text-[#0B1C2D] font-serif font-bold text-lg">
              JL
            </div>
            <span className="font-serif text-white text-lg font-semibold leading-tight">
              Jagatmitra<br />Legal Services
            </span>
          </div>
          <p className="text-sm leading-relaxed text-gray-400">
            Experienced &amp; Trusted Legal Solutions. Protecting your rights
            with integrity and unwavering dedication.
          </p>
          <div className="mt-5 space-y-1 text-sm text-gray-400">
            <p>📷 instagram.com/jagatmitralegalservices</p>
            <p>💼 linkedin.com/in/dr-gaurav-aggarwal</p>
          </div>
        </div>

        {/* Link Columns */}
        {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
          <div key={heading}>
            <h4 className="text-[#C9A24D] font-semibold text-base mb-4">{heading}</h4>
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="text-sm text-gray-400 hover:text-[#C9A24D] hover:pl-1 transition-all"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto mt-12 pt-5 border-t border-white/10 text-center text-sm text-gray-500">
        © 2026 Jagatmitra Legal Services. All Rights Reserved.
      </div>
    </footer>
  );
}
