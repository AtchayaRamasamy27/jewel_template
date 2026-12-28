import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { CollectionPage } from "./pages/CollectionPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

export const App = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="collections/:id" element={<CollectionPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
);
