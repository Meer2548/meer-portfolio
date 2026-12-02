import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-container">

        {/* Footer Top */}
        <div className="footer-top">

          <Link to="/" className="footer-brand">
            MEER<span>.</span>
          </Link>

          <nav className="footer-links" aria-label="Footer">
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
            <Link to="/services">Services</Link>
            <Link to="/work">Work</Link>
            <Link to="/contact">Contact</Link>
          </nav>

        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">

          <span>
            © {currentYear} MEER. ALL RIGHTS RESERVED.
          </span>

          <span>
            DESIGNED WITH INTENTION. BUILT WITH CODE.
          </span>

        </div>

      </div>
    </footer>
  );
}

export default Footer;