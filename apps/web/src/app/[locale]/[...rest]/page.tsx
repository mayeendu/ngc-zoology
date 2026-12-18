import { notFound } from "next/navigation";

// Sends any unknown path under /bn or /en to the localised 404 page.
export default function CatchAllPage() {
  notFound();
}
