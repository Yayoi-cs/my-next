import type {Metadata} from "next";
import {JetBrains_Mono} from "next/font/google";
import "./globals.css";
import nextConfig from "../../next.config.mjs";
const BasePath = nextConfig.basePath || ""

const mono = JetBrains_Mono({subsets: ["latin"]});

export const metadata: Metadata = {
    title: "pwned by tsune",
    description: "tsune // CTF player · pwn · rev · kernel · 0-day. Exploit writeups and research notes.",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
        <head>
            <link type={"image/x-icon"} rel="apple-touch-icon" sizes="180x180" href={BasePath + "/favicons/apple-touch-icon.png"}/>
            <link type={"image/x-icon"} rel="icon" sizes="32x32" href={BasePath + "/favicons/favicon-32x32.png"}/>
            <link type={"image/x-icon"} rel="icon" sizes="16x16" href={BasePath + "/favicons/favicon-16x16.png"}/>
            <link rel="manifest" href={BasePath + "/favicons/site.webmanifest"}/>
            <link rel="mask-icon" href={BasePath + "/favicons/safari-pinned-tab.svg"} color="#00ff9c"/>
            <meta name="msapplication-TileColor" content="#05080a"/>
            <meta name="theme-color" content="#05080a"/>
        </head>
        <body className={`${mono.className} scanlines`}>{children}</body>
        </html>
    );
}