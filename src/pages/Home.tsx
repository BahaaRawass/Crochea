import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function Home() {
  useDocumentTitle("Home");

  return <h1>Home</h1>;
}
