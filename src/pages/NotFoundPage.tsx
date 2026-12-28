import { Link } from "react-router-dom";

export const NotFoundPage = () => (
  <div className="mx-auto max-w-6xl px-5 py-32 text-center">
    <h1 className="font-display text-4xl">This page does not exist</h1>
    <Link to="/" className="button mt-8">See the collections</Link>
  </div>
);
