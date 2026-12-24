import type {Metadata} from "next";
import {Archivo} from "next/font/google";
import "./globals.css";
import nextConfig from "../../next.config.mjs";
const BasePath = nextConfig.basePath || ""

const archivo = Archivo({subsets: ["latin"], axes: ["wdth"]});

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
            <link rel="mask-icon" href={BasePath + "/favicons/safari-pinned-tab.svg"} color="#660874"/>
            <meta name="msapplication-TileColor" content="#660874"/>
            <meta name="theme-color" content="#ffffff"/>
        </head>
        <body className={archivo.className}>{children}</body>
        </html>
    );
}