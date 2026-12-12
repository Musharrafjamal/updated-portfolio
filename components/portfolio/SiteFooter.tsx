import { ArrowUp, Github, Instagram, Linkedin, Twitter } from "lucide-react";
import type { ReactNode } from "react";
import NavigationKey from "./NavigationKey";
import "./footer.css";

const socialLinks = [
  {
    label: "LinkedIn",
    Icon: Linkedin,
    href: "https://linkedin.com/in/musharrafjamal8",
  },
  { label: "GitHub", Icon: Github, href: "https://github.com/musharrafjamal" },
  {
    label: "X / Twitter",
    Icon: Twitter,
    href: "https://x.com/musharrafJamal8",
  },
  {
    label: "Instagram",
    Icon: Instagram,
    href: "https://www.instagram.com/musharraf_codeverse",
  },
];

export default function SiteFooter({ emblem }: { emblem: ReactNode }) {
  return (
    <footer className="site-footer">
      <div className="page-container">
        <div className="footer-main">
          <div className="footer-signature">
            <p className="footer-name">
              Musharraf <em>Jamal</em><span className="footer-mark">{emblem}</span>
            </p>
            <p className="footer-disciplines">Full-stack engineering <span>/</span> AI <span>/</span> Design</p>
          </div>
          <nav className="footer-keys" aria-label="Social profiles">
            {socialLinks.map((link) => (
              <NavigationKey key={link.href} {...link} newTab />
            ))}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} · Built by Musharraf</span>
          <a href="#top" className="back-top text-link" data-magnetic>
            <span className="text-link-label">Back to top</span>
            <span className="back-arrow"><ArrowUp size={18} aria-hidden="true" /></span>
          </a>
        </div>
      </div>
    </footer>
  );
}
