import { permanentRedirect } from "next/navigation";

/* The guides became the blog (1 Oct). Old links keep working. */
export default function GuidesRedirect() {
  permanentRedirect("/blog");
}
