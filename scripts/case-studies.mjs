export function renderCaseStudy(study, cases, { asset, escape, image, rich, specs }) {
  const fields = ["Client", "Industry", "Services", "Timeline"];
  const detail = asset(study["Detail Image"]);
  const gallery = number => study["Gallery " + String(number).padStart(2, "0")];
  const frame = (number, className = "") => image(gallery(number), { className });
  const title = escape(study.Title);
  const label = text => '<p class="project-label">' + escape(text) + "</p>";
  const button = text => '<a class="project-cta" href="/#growth-call">' + escape(text) + "</a>";
  const scene = detail ? ' style="--project-scene:url(' + detail + ')"' : "";

  function video(fallback, control = false) {
    const src = asset(study["Showcase Video"]);
    const poster = asset(study["Showcase Video Poster"]);
    if (!src) return fallback;
    return '<video ' + (control ? "controls" : "autoplay muted loop") +
      ' playsinline preload="metadata" src="' + src + '"' +
      (poster ? ' poster="' + poster + '"' : "") + ' aria-label="' + title + ' showcase"></video>';
  }
  function moreCard(other) {
    return '<a class="project-next-card" href="/case-studies/' + escape(other.Slug) + '">' +
      image(other.Thumbnail) + '<h3>' + escape(other.Title) + '</h3><p>' + escape(other["Short Description"]) + "</p></a>";
  }
  const index = cases.indexOf(study);
  const related = [cases[index - 1], cases[index + 1]].filter(Boolean).map(moreCard).join("");
  const stats = [[ "01", 9 ], [ "02", 6 ], [ "03", 10 ]].map(([key, number]) => {
    if (!study["Result " + key]) return "";
    return '<div class="project-stat"><div>' + frame(number) + '</div><div><small>' + key + "</small><strong>" +
      escape(study["Result " + key]) + "</strong><p>" + escape(study["Description " + key]) + "</p></div></div>";
  }).join("");

  return '<div class="project-study">' +
    '<header class="project-hero"' + scene + '><div class="project-hero-meta">' + label("Case study") +
      '<p>' + escape(study.Industry) + '</p></div><h1>' + title + '</h1>' + button("Start your project") + '</header>' +
    '<section class="project-overview"><div class="project-shell project-columns"><aside>' + label("Overview") +
      specs(Object.fromEntries(fields.map(key => [key, study[key]]))) + '</aside><div class="project-copy"><h2>' +
      escape(study["Short Description"]) + '</h2>' + rich(study.Challenge) + rich(study.Outcome) + '</div></div></section>' +
    '<section class="project-tablet" aria-label="Project walkthrough"><div>' + video(frame(1)) + '</div></section>' +
    '<section class="project-phones" aria-label="Mobile designs"><div class="project-shell">' +
      [1, 2, 3, 4].map(number => '<div class="project-phone">' + frame(number) + "</div>").join("") + '</div></section>' +
    '<section class="project-showcase"><div class="project-shell">' + label("Showcase") +
      '<div class="project-heading-row"><h2>Every state, designed with intent.</h2>' +
      '<p>From the everyday path to the edge cases, each screen answers the question the user is asking in that moment.</p></div>' +
      '<div class="project-browser">' + video([7, 9, 8].map(number => frame(number)).join(""), true) + '</div>' +
      '<div class="project-quote-row"><figure><span aria-hidden="true">“</span><blockquote>' +
      escape(study["Client Feedback Content"]) + '</blockquote><figcaption>' + image(study.Avatar) + '<div>' +
      escape(study["Client Name"]) + '<br><small>' + escape(study["Client Job Title"]) +
      '</small></div></figcaption></figure>' + frame(11) + '</div></div></section>' +
    '<section class="project-results"><div class="project-shell">' + label("Results") + '<h2>The work, by the numbers.</h2>' +
      stats + '</div></section>' +
    '<section class="project-more"><div class="project-shell"><h2>More case studies</h2><div>' + related + '</div></div></section>' +
    '<section class="project-next"' + scene + '>' + label("Work with us") + '<h2>Your growth story could be next.</h2>' +
      '<p>Tell us where you want to be in six months. We will show you how we would get there.</p>' + button("Book a call") +
    '</section></div>';
}
