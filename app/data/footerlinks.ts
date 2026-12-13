
const links = [
  {
    title: "About",
    link: "/about",
  },
  {
    title: "Work",
    link: "/work",
  },
  {
    title: "Experience",
    link: "/#Experience",
  },
  {
    title: "Contact",
    link: "/contact",
  },
  {
    title: "Posts",
    link: "/posts",
  },
];

export const contactEmail = "contact@doitnikhil.in";

export const profiles = [
  {
    link: "https://www.x.com/nxkeeyy",
    title: "X",
  },
  {
    link: "https://www.instagram.com/nikxxyyy_",
    title: "Instagram",
  },
  {
    link: "https://github.com/justnikee",
    title: "GitHub",
  },
];

const socialLinks = [...profiles, { link: "mailto:" + contactEmail, title: "Email" }];

export { links, socialLinks };
