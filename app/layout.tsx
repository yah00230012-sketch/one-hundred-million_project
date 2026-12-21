import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import PixelHeader from "@/components/PixelHeader";

export const metadata: Metadata = {
  title: "1억 모으기 플래너",
  description: "내 상황에 맞게 1억 모으기를 계획하고 진척도를 확인해요",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="min-h-screen">
        <div className="pixel-box mx-auto flex min-h-screen w-full max-w-[430px] flex-col sm:my-4 sm:min-h-[calc(100vh-2rem)]">
          <PixelHeader />
          <main className="flex-1 px-4 pb-6 pt-6">{children}</main>
          <Footer />
          <div className="h-16" />
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
