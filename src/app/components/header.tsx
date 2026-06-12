import Link from "next/link";

const HeaderComponent: React.FC = () => {
    return (
        <header className="fixed top-0 left-0 z-40 flex w-full items-center border-b border-white/10 bg-[#05080a]/80 px-5 py-3 font-sans backdrop-blur-md">
            <Link
                href={"/home"}
                className="text-lg font-semibold text-white transition-colors hover:text-gray-300"
            >
                tsune
            </Link>

            <nav className="ml-auto flex items-center gap-1 text-sm">
                <Link
                    href={"/home"}
                    className="rounded px-3 py-1 text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
                >
                    Home
                </Link>
                <Link
                    href={"/home#whoami"}
                    className="rounded px-3 py-1 text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
                >
                    whoami
                </Link>
                <Link
                    href={"/home#blog"}
                    className="rounded px-3 py-1 text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
                >
                    Blog
                </Link>
            </nav>
        </header>
    );
};

export default HeaderComponent;
