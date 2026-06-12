"use client";

import React from "react";
import { FaDiscord, FaGithub } from "react-icons/fa";

const ProfileComponent: React.FC = () => {
    return (
        <div className="mx-auto w-full max-w-2xl px-2 font-sans">
            <h1 className="mb-8 text-center text-5xl md:text-7xl font-semibold text-white">
                whoami
            </h1>

            <p className="mb-8 text-center text-sm text-gray-400">
                tsune — CTF player, author / 0-day hunter
            </p>

            <div className="mx-auto max-w-md space-y-3">

                <a
                    href="https://github.com/Yayoi-cs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 py-2 pl-4 text-gray-300 transition-colors hover:text-white"
                >
                    <FaGithub className="text-emerald-500/70" />
                    github.com/Yayoi-cs
                </a>

                <div className="flex items-center gap-3 py-2 pl-4 text-gray-300">
                    <FaDiscord className="text-emerald-500/70" />
                    discord: @changbecky
                </div>
            </div>
        </div>
    );
};

export default ProfileComponent;
