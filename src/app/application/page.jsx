import { redirect } from "next/navigation";

// The old "Applications" page now lives in the About page.
export default function Application() {
  redirect("/about#use-cases");
}
