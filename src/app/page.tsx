import { FaChevronDown } from "react-icons/fa";

import BlogList from "@/app/components/blogList";
import HeaderComponent from "@/app/components/header";
import ParticleField from "@/app/components/particles/particleField";
import ProfileComponent from "@/app/components/profile";
import WheelPager from "@/app/components/wheelPager";

export default function Home() {
    return (
        <>
            <ParticleField />
            <WheelPager />
            <HeaderComponent />
            <main>
                <section id="top" className="screen gutter relative flex flex-col justify-end pb-24 landscape:justify-center landscape:pb-0">
                    <h1 className="hero-title">
                        pwned by
                        <br />
                        tsune
                    </h1>
                    <a
                        href="#whoami"
                        aria-label="Go to whoami"
                        className="absolute bottom-5 left-1/2 -translate-x-1/2 p-4 text-brand"
                    >
                        <FaChevronDown aria-hidden="true" />
                    </a>
                </section>

                <section
                    id="whoami"
                    className="screen gutter flex flex-col justify-end pb-12 pt-20 landscape:grid landscape:grid-cols-2 landscape:items-center landscape:pb-20"
                >
                    <div className="landscape:col-start-2 landscape:pl-[8vw]">
                        <ProfileComponent />
                    </div>
                </section>

                <section
                    id="blog"
                    className="blog-screen gutter grid grid-rows-[26svh_minmax(0,1fr)] gap-5 pb-8 pt-20 md:pt-28 landscape:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] landscape:grid-rows-1 landscape:lg:pb-16"
                >
                    <h2 className="section-title self-end landscape:self-start">Blog</h2>
                    <div className="min-h-0 overflow-hidden border border-mist bg-white">
                        <BlogList />
                    </div>
                </section>
            </main>
        </>
    );
}
