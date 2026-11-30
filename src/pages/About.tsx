import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function About() {
  useDocumentTitle("About Us");

  return <h1>About Us</h1>;
}
