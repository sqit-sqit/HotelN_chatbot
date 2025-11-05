import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Hotel Chatbot",
  description: "Chatbot dla hotelu",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl" className={`${montserrat.variable}`}>
      <body className="flex flex-col min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}



