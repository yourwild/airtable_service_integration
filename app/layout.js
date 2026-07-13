import "./globals.css";

export const metadata = {
  title: "ApexCatalog | Premium Product Catalog & Inquiries",
  description: "Explore our premium high-end tech products and submit custom service inquiries. Powered by Airtable CMS API and automated Gmail communications.",
  keywords: "airtable, nodemailer, next.js, gmail api, CRM inquiry, developer catalog",
  authors: [{ name: "Airtable Integration Demo" }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
