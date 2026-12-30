// One line per place. Empty ('') means it does not exist yet, and the page leaves it out.
window.LINKS = {
  website: '../', // the website is one folder up
  desktop: '', // the website walkthrough, for example 'walkthrough.mp4'
  phone: '', // the phone walkthrough, for example 'phone.mp4'
  how: '#how', // the panel on this page
  resume: '', // for example 'resume.pdf'
  portfolio: '', // 'https://christophergamboa.com' when the new one is ready
};
// Off until Christopher has approved the words. Empty or false leaves no gap on the page.
window.MORE = {
  contact: '', // 'mailto:…' or a link; shown as "Contact" on the front page and at the end of the story
  about: '', // one short line about him, in his own words
  pricingStory: false, // the seventh decision; needs story/7-pricing-before-desktop.jpg and -phone.jpg
};
// Preview on this computer only: index.html?all shows all six places with stand-ins.
if (/[?&]all\b/.test(location.search) && /^(localhost|127\.0\.0\.1|)$/.test(location.hostname)) {
  LINKS.desktop ||= 'img/stand-in.mp4';
  LINKS.phone ||= 'img/stand-in.mp4';
  LINKS.resume ||= '#resume';
  LINKS.portfolio ||= 'https://christophergamboa.com';
  MORE.contact ||= '#contact';
  MORE.about ||= 'One short line about Christopher goes here.';
  MORE.pricingStory = true;
}
