import React from "react";
import { FaFlag } from "react-icons/fa";

export interface blogCardArgs {
    title: string;
    description: string;
    link: string;
    category: string;
    topic: string;
    index: number;
}

const BlogCard: React.FC<blogCardArgs> = ({ title, description, link, category }) => {
    const nav = () => {
        window.open(link, "_blank");
    };
    return (
        <div
            onClick={nav}
            className={
                "flex font-sans m-5 wrap-parent overflow-hidden flex-row w-4/5 max-h-40 lg:w-1/2 md:w-2/3 rounded-2xl cursor-pointer shadow-2xl shadow-emerald-900/40 hover:shadow-2xl hover:shadow-emerald-500/30"
            }
        >
            <div className={"flex w-2/5 my-bg-wrap"}>
                <div className="hexagon-wrapper">
                    <div className="hexagon">
                        <FaFlag className={"self-center z-20 text-5xl"} />
                    </div>
                </div>
            </div>
            <div className={"flex relative w-3/5"}>
                <div className={"absolute flex-col h-full p-3 flex w-full z-0 justify-center"}>
                    <p className={"text-xs uppercase tracking-widest text-gray-400"}>{category}</p>
                    <p className={"md:text-base text-sm font-medium text-gray-300 break-all overflow-hidden"}>{link}</p>
                    <p className={"text-xs text-gray-500 mt-1 overflow-hidden"}>{description}</p>
                </div>
                <div className={"absolute h-full flex wrap-right w-full z-10"}>
                    <div className={"flex mb:p-5 ps-2 flex-col justify-center"}>
                        <p className={"text-xl md:text-2xl font-semibold text-white"}>{title}</p>
                    </div>
                </div>
            </div>
            <style jsx>
                {`
                    .wrap-parent {
                        background: linear-gradient(120deg, #04130d 0%, #06201a 100%);
                        border: 1px solid rgba(0, 255, 156, 0.18);
                    }

                    .wrap-parent:hover {
                        border-color: rgba(0, 255, 156, 0.45);
                    }

                    .wrap-right {
                        background: #0a1311;
                        width: 100%;
                        transition: width 0.5s ease, transform 0.5s ease;
                    }

                    .wrap-parent:hover .wrap-right {
                        transform: translateX(100%);
                        overflow: hidden;
                    }

                    .hexagon-wrapper {
                        margin: auto;
                        display: flex;
                        text-align: initial;
                        width: 150px;
                        height: 150px;
                        cursor: pointer;
                    }

                    .hexagon {
                        position: relative;
                        width: 46%;
                        height: 80%;
                        margin: auto;
                        background: linear-gradient(-180deg, #0d2a20, #04130d);
                        display: flex;
                        align-content: center;
                        justify-content: center;
                        transition: 0.5s;
                    }

                    .hexagon svg {
                        z-index: 1;
                        margin: auto;
                        font-size: 50px;
                        color: transparent;
                        fill: transparent;
                        background: linear-gradient(45deg, #00ff9c, #00e5ff);
                        background-clip: text;
                        -webkit-background-clip: text;
                    }

                    .hexagon:before,
                    .hexagon:after {
                        position: absolute;
                        content: "";
                        background: inherit;
                        height: 100%;
                        width: 100%;
                        border-radius: 0;
                        transition: 0.5s;
                        transform-origin: center;
                    }

                    .hexagon:before {
                        transform: rotateZ(60deg);
                    }

                    .hexagon:after {
                        transform: rotateZ(-60deg);
                    }

                    .wrap-parent:hover .hexagon {
                        border-radius: 50px;
                        transform: rotate(360deg);
                        transition: 0.5s;
                    }

                    .wrap-parent:hover .hexagon:before,
                    .wrap-parent:hover .hexagon:after {
                        border-radius: 50px;
                        transition: 0.5s;
                    }
                `}
            </style>
        </div>
    );
};

export default BlogCard;
