import {redirect} from "next/navigation";

export default function Whoami() {
    redirect("/home#whoami")
}
