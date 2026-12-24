import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: "#660874",
        ink: "#241a28",
        ash: "#6b5f70",
        mist: "#e4d8e8",
        petal: "#f8f3fa",
      },
    },
  },
  plugins: [],
};
export default config;
