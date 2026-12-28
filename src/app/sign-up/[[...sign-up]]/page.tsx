import { redirect } from "next/navigation";

/** Nobody can register here. Old links lead to the sign-in page. */
export default function SignUpPage() {
  redirect("/sign-in");
}
