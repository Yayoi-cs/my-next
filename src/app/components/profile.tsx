import { FaDiscord, FaGithub } from "react-icons/fa";

const ProfileComponent: React.FC = () => (
    <div className="max-w-md">
        <h2 className="section-title">whoami</h2>
        <p className="mt-5 text-lg leading-relaxed md:mt-8 md:text-xl md:leading-relaxed">
            <strong className="font-bold text-brand">tsune</strong>
            <br />
            CTF player, author / 0-day hunter
        </p>
        <ul className="mt-6 md:mt-10">
            <li>
                <a
                    href="https://github.com/Yayoi-cs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 border-t border-mist py-4 hover:text-brand"
                >
                    <FaGithub className="text-xl text-brand" aria-hidden="true" />
                    github.com/Yayoi-cs
                </a>
            </li>
            <li className="flex items-center gap-4 border-y border-mist py-4">
                <FaDiscord className="text-xl text-brand" aria-hidden="true" />
                discord: @changbecky
            </li>
        </ul>
    </div>
);

export default ProfileComponent;
