import React from "react";
import { createRoot } from "react-dom/client";
import { CSHero, CSIntro, CSBento } from "./CaseStudyA";
import { CSImageCard, CSSlideGallery } from "./CaseStudyB";
import { CSPlatforms, CSWatermark, CSMore } from "./CaseStudyC";

const sections = { CSHero, CSIntro, CSBento, CSImageCard, CSSlideGallery, CSPlatforms, CSWatermark, CSMore };
const data = JSON.parse(document.querySelector("#alras-controls").textContent);

for (const host of document.querySelectorAll<HTMLElement>("[data-alras-section]")) {
    const name = host.dataset.alrasSection as keyof typeof sections;
    const Section = sections[name];
    createRoot(host).render(<Section {...data[name]} />);
}
