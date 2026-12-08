import { redirect } from "next/navigation";

// The proxy normally sends "/" to /train or /login; this is the fallback.
export default function Home() {
  redirect("/train");
}
