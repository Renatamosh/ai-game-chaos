// The contact and legal pages. They are part of the site, so they exist before anyone saves them
// in /admin; once a page is saved there, the saved one is shown. See lib/built-in.ts.

/** The address in all three pages and on the contact form. */
export const CONTACT_EMAIL = "hello@omg-games.com";

/** Who runs the site, as the privacy policy and the terms name them. */
const OPERATOR = "Renata Moshkovich, based in Switzerland";

export interface BuiltInPage {
  slug: string;
  title: string;
  body: string;
  seo: { title: string; description: string };
  faqs?: { q: string; a: string }[];
}

const mail = `[${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})`;

export const BUILT_IN_PAGES: BuiltInPage[] = [
  {
    slug: "contact",
    title: "Contact OMG Games",
    seo: {
      title: "Contact Us: Questions and Game Ideas | OMG Games",
      description:
        "Contact OMG Games with a question, a game idea or a problem on the site. Send us a message with the form or write to hello@omg-games.com.",
    },
    body: `Do you have a question, an idea for a new game, or a problem to report? We would love to hear from you. Fill in the form, or write to ${mail}.

If a game isn't working, tell us which game it is and which phone or browser you use. That helps us find the problem faster.`,
    faqs: [
      {
        q: "Can I suggest a question or a new game?",
        a: "Yes, please do. Tell us the idea in a few sentences and who you would play it with. Many good questions come from players.",
      },
      {
        q: "Do I need an account to play?",
        a: "No. All our [free online games](/games) work in your browser without an account or a download.",
      },
      {
        q: "How do I delete my data?",
        a: "Scores and streaks are saved only in your own browser, so you can remove them by clearing the site data there. For anything you sent us, write to us and we will delete it. Our [privacy policy](/privacy-policy) explains the details.",
      },
    ],
  },
  {
    slug: "privacy-policy",
    title: "Privacy policy",
    seo: {
      title: "Privacy Policy: How We Use Your Data | OMG Games",
      description:
        "What OMG Games collects when you play, read or write to us, why we collect it, who we share it with, how long we keep it and how to have it deleted.",
    },
    body: `Last updated: 2 January 2027

This policy explains what omg-games.com collects when you visit, why, and what you can do about it. In short: you play without an account, your scores stay in your own browser, we measure visits with Google Analytics and with our own statistics, which use no cookies, and we only have your name and email address if you send them to us.

## Who is responsible

This site is run by ${OPERATOR}. For any question about your data, write to ${mail}.

## What we collect and why

### When you visit the site

We use Google Analytics to see how many people visit, which pages they open and roughly where they come from. Google Analytics sets cookies and receives technical data, such as your IP address, browser, device type and the pages you view. We use this to understand which games people enjoy and to improve the site.

You can stop this by blocking cookies in your browser or by installing the [Google Analytics opt-out add-on](https://tools.google.com/dlpage/gaoptout). The games keep working.

We also keep our own visitor statistics in our own database. They use no cookies and save nothing in your browser. For each page view we store the page, the time and how long it was open, whether a game was played, the website or campaign link you came from, your type of device, and your time zone, which tells us the country. To count visitors, our server turns your IP address and browser type into a code, using a secret key that we delete and replace every day. We do not store your IP address, and once the key is deleted we can no longer link the code to you.

Our fonts are loaded from Google Fonts, so your browser sends its IP address to Google when it downloads them. The services that host the site also keep short technical logs to deliver pages and to protect the site from misuse.

### When you play

Scores, streaks and the names you type at the table are saved in your own browser. They are not sent to us. You can remove them at any time by clearing the site data in your browser.

### When you write to us

If you use the [contact form](/contact) or send us an email, we receive your name, your email address and your message. We use them only to answer you.

The form has a spam check that runs on our own server and in your browser. It sets no cookies and sends nothing to another company. To stop large amounts of spam, our server remembers the IP address of a sender for up to one hour.

### When you join the newsletter

If you sign up for our newsletter, we store your email address, the date and the page you signed up on. We use them only to send you the newsletter, with your consent. You can withdraw it at any time.

## Who we share data with

We do not sell your data. We use these services to run the site:

- **Google**, for visitor statistics, fonts and the inbox where we read our email.
- **Hostinger**, for hosting the website and our email.
- **Lovable and Supabase**, for the database.

Some of these companies process data outside your country, including in the United States.

## How long we keep it

- **Messages you send us:** as long as we need them to help you. Ask us to delete a message and we will.
- **Newsletter data:** until you unsubscribe or ask us to delete it.
- **Google Analytics data:** Google deletes it after the retention period set in our account. The cookies stay in your browser for up to two years, unless you remove them sooner.
- **Our own visitor statistics:** 25 months.
- **Data in your browser:** until you clear it.

## Your rights

You can ask us for a copy of your data, and ask us to correct it, delete it, limit how we use it or move it to another service. You can also object to how we use it and withdraw consent at any time. Write to ${mail} and we will reply within one month.

If you think we handle your data wrongly, you can complain to the data protection authority in your country. In Switzerland, that is the [Federal Data Protection and Information Commissioner](https://www.edoeb.admin.ch/en).

## Children

OMG Games is made for adults. Please don't send us personal data if you are under 16. If a child has written to us or signed up, let us know and we will delete the data.

## Changes to this policy

When we change how we use data, we update this page and the date at the top.`,
  },
  {
    slug: "terms-and-conditions",
    title: "Terms and conditions",
    seo: {
      title: "Terms and Conditions | OMG Games",
      description:
        "The terms for using OMG Games: who the games are for, how to play fairly and safely, what you may do with our content, and what we are responsible for.",
    },
    body: `Last updated: 2 January 2027

These terms apply when you use omg-games.com, which is run by ${OPERATOR}. By using the site, you agree to them. If you don't agree, please don't use the site.

## Using the games

Our games are free and made for adults. You can play them without an account, at home, at work or at a party. Some questions are about dating, relationships and nights out, so choose games and levels that suit the people you play with.

You are responsible for how you play. No question or dare is an obligation: anyone can skip one at any time. Never do anything dangerous or illegal because of a game, and never push someone to do so.

## Just for fun

Quiz results, verdicts and trivia are entertainment. They are not medical, psychological, legal or relationship advice.

## What you may not do

- Break the law or harm other people with the help of the site.
- Attack or overload the site, or try to get around its security.
- Copy large parts of the site with automated tools, or publish our games and texts as your own.
- Send spam, abuse or other people's private data through our contact form.

## Our content

The games, texts, drawings and design on this site belong to us or to the people who let us use them. You may share links, and use our questions with your friends, your class or your team. To publish or sell any part of the site, ask us first.

Names of films, songs and artists that appear in trivia games belong to their owners. We are not connected to them.

## Ideas you send us

If you send us an idea for a question or a game, we may use it on the site for free. You keep the right to use your idea yourself.

## Links to other sites

Some pages link to other websites. We don't control them and are not responsible for what they contain.

## Availability and responsibility

We do our best to keep the site working and correct, but we can't promise that it is always available or free of errors. The site is provided as it is. We may change or remove games at any time.

As far as the law allows, we are not responsible for loss or damage that comes from using the site. Nothing in these terms limits rights that the law gives you as a consumer, or our responsibility where the law does not allow it to be limited.

## Your privacy

Our [privacy policy](/privacy-policy) explains what data we collect and why.

## Which law applies

Swiss law applies to these terms. If you are a consumer, you also keep the protection of the laws of the country you live in.

## Changes to these terms

We may update these terms. The date at the top shows when we last did. If you keep using the site after a change, the new terms apply.

## Questions

Write to ${mail} or use our [contact form](/contact).`,
  },
];
