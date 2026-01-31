import { Montserrat } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/header/Header";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/provider/themeProvider";


const poppins = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  title: "EducraftAi | Home",
  description: "An Ai saas web application that generates study note and lesson plans for educators.",
};

export default function RootLayout({ children }) {
  // Render a matching server-side default theme class to avoid hydration
  // mismatch when the client theme provider applies a class to <html>.
  const defaultThemeClass = "light"

  return (
    <html lang="en" nighteye="disabled" className={defaultThemeClass} style={{ colorScheme: defaultThemeClass }}>
      <body
        className={`${poppins.variable} font-poppins antialiased`}
      >
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        disableTransitionOnChange
      >
          <Header/>
          <Toaster richColors position="top-right" />
          {children}
      </ThemeProvider>
      </body>
    </html>
  );
}
