import type { Metadata } from "next";
import "@fontsource-variable/outfit/index.css";
import "@fontsource-variable/inter/index.css";
import "./globals.css";
import "./site.css";
import "./chibi.css";
import { ThemeProvider } from "./context/ThemeContext";
import portfolioData from "../data/portfolioData.json";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Shahidh Saliheen | Urban Planner • GIS & Spatial Data Analyst",
  description: "Professional portfolio of Shahidh Saliheen, an Urban Planning graduate specializing in GIS, Remote Sensing, Urban Analytics, Spatial Data Science, and Sustainable Development.",
  keywords: [
    "Urban Planning",
    "GIS Analyst",
    "Remote Sensing",
    "Urban Analytics",
    "Spatial Data Science",
    "Sustainable Development",
    "Smart Cities",
    "ArcGIS Pro",
    "Google Earth Engine"
  ],
  authors: [{ name: "Shahidh Saliheen" }],
  metadataBase: new URL("https://shahidhms.github.io"),
  openGraph: {
    title: "Shahidh Saliheen, Urban Planner and GIS Specialist",
    description: "Building sustainable cities through data, technology and planning. Projects, maps and 3D models.",
    url: "/urban-portfolio/",
    type: "website",
    images: [{ url: "/urban-portfolio/media/og.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: "/urban-portfolio/media/icon.png",
    apple: "/urban-portfolio/media/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = portfolioData.profile.gaMeasurementId;

  return (
    <html
      lang="en"
      className="dark antialiased"
      suppressHydrationWarning
    >
      <head>
        {/* set the saved theme and start the loading screen before first paint */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("theme")==="light"){document.documentElement.classList.remove("dark");document.documentElement.classList.add("light")}}catch(e){}if(!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("is-loading");setTimeout(function(){document.documentElement.classList.remove("is-loading")},12000)}` }} />
        {gaId && gaId !== "G-XXXXXXXXXX" && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
      </head>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
