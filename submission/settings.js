// One line per place. Empty ('') means it does not exist yet, and the page leaves it out.
window.LINKS = {
  website: '../', // the website is one folder up
  // The website in an iPhone-sized frame. Left out on a phone, where the website already is the phone version.
  mobile: matchMedia('(width < 700px), (height < 500px) and (pointer: coarse)').matches ? '' : 'phone.html',
  desktop: '', // the website walkthrough, for example 'walkthrough.mp4'
  phone: '', // the phone walkthrough, for example 'phone.mp4'
  how: '#how', // the panel on this page
  resume: '../portfolio/Christopher-Gamboa-UIUX-Resume.pdf',
  portfolio: '../portfolio/',
};
// Off until Christopher has approved the words. Empty or false leaves no gap on the page.
window.MORE = {
  contact: '', // 'mailto:…' or a link; shown as "Contact" on the front page and at the end of the story
  about: '', // one short line about him, in his own words
};
// Preview on this computer only: index.html?all shows all six places with stand-ins.
if (/[?&]all\b/.test(location.search) && /^(localhost|127\.0\.0\.1|)$/.test(location.hostname)) {
  LINKS.desktop ||= 'img/stand-in.mp4';
  LINKS.phone ||= 'img/stand-in.mp4';
  LINKS.resume ||= '#resume';
  LINKS.portfolio ||= '../portfolio/';
  MORE.contact ||= '#contact';
  MORE.about ||= 'One short line about Christopher goes here.';
}
