import React from "react";

const TEAM = [
  ["Mohammad Rizwan", "mrizwan83", "mohammad-h-rizwan"],
  ["Victor Cheng", "vstoic", "victorcheng3"],
  ["Tara Oliver", "Tara-Oliver", "tara-oliver"],
  ["Tom Léger", "legertom", "tomleger3000"],
];

const Footer = () => (
  <footer className="footer">
    <p>Crawl was made by</p>
    <ul>
      {TEAM.map(([name, github, linkedin]) => (
        <li key={github}>
          <strong>{name}</strong>
          <a href={`https://github.com/${github}`} target="_blank" rel="noreferrer" aria-label={`${name} on GitHub`}>GitHub</a>
          <a href={`https://www.linkedin.com/in/${linkedin}/`} target="_blank" rel="noreferrer" aria-label={`${name} on LinkedIn`}>LinkedIn</a>
        </li>
      ))}
    </ul>
  </footer>
);

export default Footer;
