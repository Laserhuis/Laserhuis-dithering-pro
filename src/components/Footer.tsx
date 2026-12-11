import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

const Footer = () => (
  <footer className="border-t border-border bg-section-alt">
    <div className="container py-10">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center">
              <Zap className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="text-base font-bold text-foreground">Laserhuis</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Browser-based image preparation for laser engraving. Free to use, no account required.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Workflows</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/laser-image-preparation/one-click" className="hover:text-foreground transition-colors">Auto</Link></li>
            <li><Link to="/laser-image-preparation/easy-mode" className="hover:text-foreground transition-colors">Guided</Link></li>
            <li><Link to="/laser-image-preparation/advanced-mode" className="hover:text-foreground transition-colors">Expert</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Resources</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/toolset" className="hover:text-foreground transition-colors">Toolset</Link></li>
            <li><Link to="/faq" className="hover:text-foreground transition-colors">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Features</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>20+ dithering algorithms</li>
            <li>SVG vector export</li>
            <li>3D illusion generator</li>
            <li>3 free images/day</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} LaserHuis. All rights reserved. v1.2.0-A++++</p>
        <p className="text-xs text-muted-foreground">Made for the laser engraving community</p>
      </div>
    </div>
  </footer>
);

export default Footer;
